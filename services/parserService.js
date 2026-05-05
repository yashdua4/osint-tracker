class ParserService {
    constructor() {
        this.emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        // Simple generic phone number regex (matches international and common US formats)
        this.phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
        this.sensitiveKeywords = ['password', 'api_key', 'confidential', 'secret', 'token', 'credential'];
    }

    extractEmails(text) {
        if (!text) return [];
        const matches = text.match(this.emailRegex);
        return matches ? [...new Set(matches)] : [];
    }

    extractPhones(text) {
        if (!text) return [];
        const matches = text.match(this.phoneRegex);
        // Clean and deduplicate
        const cleaned = matches ? matches.map(m => m.trim()) : [];
        return [...new Set(cleaned)];
    }

    extractKeywords(text) {
        if (!text) return [];
        const lowerText = text.toLowerCase();
        const found = [];
        this.sensitiveKeywords.forEach(keyword => {
            if (lowerText.includes(keyword)) {
                found.push(keyword);
            }
        });
        return found;
    }

    parseAll(text) {
        return {
            emails: this.extractEmails(text),
            phones: this.extractPhones(text),
            keywords: this.extractKeywords(text)
        };
    }
}

module.exports = new ParserService();
