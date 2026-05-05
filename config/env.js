const dotenv = require('dotenv');
const path = require('path');

// Load .env file
const result = dotenv.config({ path: path.resolve(__dirname, '../.env') });

if (result.error) {
    console.warn("⚠️ No .env file found. Falling back to system environment variables.");
}

// 1. Validate required environment variables
const requiredVariables = [
    'TELEGRAM_TOKEN',
    'GOOGLE_API_KEY',
    'SEARCH_ENGINE_ID',
    'FIREBASE_CONFIG'
];

for (const envVar of requiredVariables) {
    if (!process.env[envVar]) {
        console.error(`❌ CRITICAL: Missing required environment variable: ${envVar}`);
        process.exit(1); // Stop app if missing
    }
}

console.log("✅ Config loaded successfully.");

// 2. Export clean config object
module.exports = {
    telegramToken: process.env.TELEGRAM_TOKEN,
    googleApiKey: process.env.GOOGLE_API_KEY,
    searchEngineId: process.env.SEARCH_ENGINE_ID,
    firebaseConfigPath: process.env.FIREBASE_CONFIG
};
