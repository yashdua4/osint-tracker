const express = require('express');
const bodyParser = require('body-parser');
const firebaseAdmin = require('firebase-admin');
const axios = require('axios');
const { googleApiKey, customSearchEngineId, firebaseConfig } = require('./config');

const app = express();
const port = process.env.PORT || 3000;

firebaseAdmin.initializeApp({
    credential: firebaseAdmin.credential.cert(require(firebaseConfig)),
    databaseURL: "https://osint-7bb43.firebaseio.com"
});

const db = firebaseAdmin.firestore();

app.use(bodyParser.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/views/index.html');
});

app.get('/search', async (req, res) => {
    const query = req.query.query;
    try {
        const results = await googleSearch(query);
        res.json(results);
    
        saveSearchToFirebase(req.query.chatId || 'web', query, results);
    } catch (error) {
        res.status(500).send('Error performing search');
    }
});

app.get('/domino-search', async (req, res) => {
    const query = req.query.query;
    try {
        const results = await fetchDominoData(query);
        res.json(results);

        saveSearchToFirebase(req.query.chatId || 'web', query, results);
    } catch (error) {
        res.status(500).send('Error performing Domino search');
    }
});

async function googleSearch(query) {
    console.log(`[MOCK] Google search for: ${query}`);
    return [
        {
            title: `[MOCK] OSINT Trace: ${query}`,
            link: `https://osint-database.example.com/trace?q=${encodeURIComponent(query)}`,
            snippet: `Found multiple public records linking to ${query}. Proceed with caution.`
        },
        {
            title: `[MOCK] Credentials Leak: ${query}`,
            link: `https://darkweb-monitor.example.com/leak/${encodeURIComponent(query)}`,
            snippet: `A potential credential leak was identified containing references to ${query}.`
        }
    ];
}

async function fetchDominoData(query) {
    console.log(`[MOCK] Domino search for: ${query}`);
    return [
        {
            title: `[DOMINO MOCK] Intel Report: ${query}`,
            link: `https://domino.example.com/intel/${encodeURIComponent(query)}`,
            snippet: `Classified Domino tracking data suggests elevated risk for query: ${query}.`
        }
    ];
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

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
