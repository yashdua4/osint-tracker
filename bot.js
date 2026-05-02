const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const firebaseAdmin = require('firebase-admin');
const { telegramToken, googleApiKey, customSearchEngineId, firebaseConfig } = require('./config');

firebaseAdmin.initializeApp({
    credential: firebaseAdmin.credential.cert(require(firebaseConfig)),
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
    } else if (message.startsWith('/domino-search')) {
        const query = message.split(' ').slice(1).join(' ');
        fetchDominoData(query)
            .then(results => {
                if (results) {
                    const response = results.map((result, index) => `${index + 1}. ${result.title}\n${result.link}`).join('\n\n');
                    bot.sendMessage(chatId, `Here are the Domino results for "${query}":\n\n${response}`);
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

function googleSearch(query) {
    console.log(`[MOCK BOT] Google search for: ${query}`);
    return Promise.resolve([
        {
            title: `[MOCK] OSINT Trace: ${query}`,
            link: `https://osint-database.example.com/trace?q=${encodeURIComponent(query)}`
        },
        {
            title: `[MOCK] Credentials Leak: ${query}`,
            link: `https://darkweb-monitor.example.com/leak/${encodeURIComponent(query)}`
        }
    ]);
}

function fetchDominoData(query) {
    console.log(`[MOCK BOT] Domino search for: ${query}`);
    return Promise.resolve([
        {
            title: `[DOMINO MOCK] Intel Report: ${query}`,
            link: `https://domino.example.com/intel/${encodeURIComponent(query)}`
        }
    ]);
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
    bot.sendMessage(msg.chat.id, 'Here are the commands you can use:\n/osint [keyword] - Search for information on Google\n/domino-search [keyword] - Search for information on Domino\n/start - Start the bot\n/help - Get help information');
});
