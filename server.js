const express = require('express');
const bodyParser = require('body-parser');
const firebaseAdmin = require('firebase-admin');
const axios = require('axios');
const { googleApiKey, searchEngineId, firebaseConfigPath } = require('./config/env');

const app = express();
const port = process.env.PORT || 3000;

firebaseAdmin.initializeApp({
    credential: firebaseAdmin.credential.cert(require(firebaseConfigPath)),
    databaseURL: "https://osint-7bb43.firebaseio.com"
});

const db = firebaseAdmin.firestore();

app.use(bodyParser.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/views/index.html');
});

app.get('/search', async (req, res) => {
    try {
        console.log("🔍 Incoming query:", req.query.query);
        const query = req.query.query;
        
        const results = await googleSearch(query);
        console.log("✅ Results fetched:", results.length);
        res.json({
            success: true,
            data: results
        });
    
        try {
            await saveSearchToFirebase(req.query.chatId || 'web', query, results);
        } catch(e) {
            console.error("⚠️ Firebase error:", e.message);
        }
    } catch (error) {
        console.error("❌ SEARCH ERROR:", error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

async function googleSearch(query) {
    try {
        if (!process.env.GOOGLE_API_KEY) {
            console.error("Missing Google API key");
            return [];
        }
        
        console.log("📡 Calling Google API...");
        console.log("Query:", query);
        // console.log("API KEY (first 5 chars):", process.env.GOOGLE_API_KEY.substring(0, 5));
        // console.log("CX:", process.env.SEARCH_ENGINE_ID);
        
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
        
        if (!response.data || !response.data.items) {
            console.log("📊 Google returned: 0");
            return [];
        }
        
        console.log("📊 Google returned:", response.data.items.length);
        return response.data.items.map(item => ({
            title: item.title,
            link: item.link,
            snippet: item.snippet
        }));
    } catch (error) {
        console.error("❌ Google API FULL ERROR:", error.response?.data || error.message);
        // Do not crash, just return empty array so frontend shows "No results found"
        return [];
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

app.use((err, req, res, next) => {
    console.error("🔥 GLOBAL ERROR:", err.stack);
    res.status(500).json({ 
        success: false,
        error: err.message 
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
