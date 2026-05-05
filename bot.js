const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const firebaseAdmin = require('firebase-admin');
const { telegramToken, googleApiKey, searchEngineId, firebaseConfigPath } = require('./config/env');

firebaseAdmin.initializeApp({
    credential: firebaseAdmin.credential.cert(require(firebaseConfigPath)),
    databaseURL: "https://osint-7bb43.firebaseio.com"
});

const db = firebaseAdmin.firestore();

const bot = new TelegramBot(telegramToken, { polling: true });

bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const message = msg.text;

    if (message.startsWith('/osint')) {
        const query = message.split(' ').slice(1).join(' ');
        googleSearch(query)
            .then(results => {
                if (results) {
                    const response = results.map((result, index) => `${index + 1}. ${result.title}\n${result.link}`).join('\n\n');
                    bot.sendMessage(chatId, `Here are the results for "${query}":\n\n${response}`);

                    saveSearchToFirebase(chatId, query, results);
                } else {
                    bot.sendMessage(chatId, `Sorry, no results found for "${query}".`);
                }
            })
            .catch(err => {
                bot.sendMessage(chatId, `Sorry, something went wrong: ${err.message}`);
            });

    } else {
        bot.sendMessage(chatId, `You said: ${message}`);
    }
});

async function googleSearch(query) {
    try {
        console.log(`[BOT API] Real Google search for: ${query}`);
        const response = await axios.get(
            "https://www.googleapis.com/customsearch/v1",
            {
                params: {
                    key: process.env.GOOGLE_API_KEY,
                    cx: process.env.SEARCH_ENGINE_ID,
                    q: query
                }
            }
        );
        
        if (response.data && response.data.items) {
            console.log(`[BOT API] Found ${response.data.items.length} results.`);
            return response.data.items.map(item => ({
                title: item.title,
                link: item.link,
                snippet: item.snippet
            }));
        } else {
            console.log(`[BOT API] No results found.`);
            return [];
        }
    } catch (error) {
        console.error(`[BOT API] Google Search Error: ${error.message}`);
        if (error.response && error.response.status === 429) {
            throw new Error("API limit reached, try again later");
        }
        throw new Error("Failed to perform search");
    }
}

function saveSearchToFirebase(chatId, query, results) {
    const docRef = db.collection('searches').doc();
    return docRef.set({
        chatId: chatId,
        query: query,
        results: results,
        timestamp: firebaseAdmin.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        console.log('Search query and results saved to Firestore');
    }).catch(error => {
        console.error('Error saving to Firestore:', error);
    });
}

bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, 'Welcome! How can I assist you today?');
});

bot.onText(/\/help/, (msg) => {
    bot.sendMessage(msg.chat.id, 'Here are the commands you can use:\n/osint [keyword] - Search for information on Google\n/start - Start the bot\n/help - Get help information');
});
