# OSINT Tracker

Phase 2 of the OSINT Tracker system. This is a Node.js based web application and Telegram bot that integrates real Google Dorking and web crawling for Open-Source Intelligence gathering.

## Features

- **Real Google Custom Search Integration**: Perform advanced dorking queries dynamically.
- **Web Crawler**: Extract links, emails, phone numbers, and sensitive keywords with depth and concurrency control.
- **Entity Resolution**: Normalizes and deduplicates findings.
- **Probabilistic Scoring**: Analyzes graph networks to assign dynamic risk scores.
- **Secure Configuration**: Fully `.env` based, ensuring API keys are not leaked.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your actual credentials:
   - `TELEGRAM_TOKEN`: Your Telegram Bot API token.
   - `GOOGLE_API_KEY`: Your Google Custom Search API key.
   - `SEARCH_ENGINE_ID`: Your Google Search Engine ID (cx).
   - `FIREBASE_CONFIG`: Path to your Firebase service account JSON file.

3. **Provide Firebase Credentials**
   Place your Firebase service account JSON file at the path specified in your `.env` file (e.g., `./serviceAccountKey.json.json`).

4. **Start the Application**
   ```bash
   npm start
   ```
   Or to run the server directly:
   ```bash
   node server.js
   ```

## Security

Please ensure that `.env` and your Firebase credential JSON files are **NEVER** committed to version control. They are listed in `.gitignore` by default.
