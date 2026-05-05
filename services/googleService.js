const axios = require('axios');

class GoogleService {
    constructor() {
        this.apiKey = process.env.GOOGLE_API_KEY;
        this.searchEngineId = process.env.SEARCH_ENGINE_ID;
        this.baseUrl = 'https://www.googleapis.com/customsearch/v1';
    }

    async search(query) {
        if (!this.apiKey || !this.searchEngineId) {
            console.warn('[GoogleService] API Key or Search Engine ID not found in .env. Falling back to mock.');
            return this._mockSearch(query);
        }

        try {
            console.log(`[GoogleService] Searching for: ${query}`);
            const response = await axios.get(this.baseUrl, {
                params: {
                    key: this.apiKey,
                    cx: this.searchEngineId,
                    q: query
                }
            });

            if (response.data && response.data.items) {
                return response.data.items.map(item => ({
                    title: item.title,
                    link: item.link,
                    snippet: item.snippet
                }));
            }
            return [];
        } catch (error) {
            console.error('[GoogleService] Error performing Google Search:', error.message);
            throw new Error('Failed to retrieve search results');
        }
    }

    _mockSearch(query) {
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
}

module.exports = new GoogleService();
