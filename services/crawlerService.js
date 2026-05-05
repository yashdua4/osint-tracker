const axios = require('axios');
const cheerio = require('cheerio');
const pLimit = require('p-limit');
const parserService = require('./parserService');

class CrawlerService {
    constructor() {
        // Concurrency limit for crawler
        this.limit = pLimit(5);
    }

    async crawlWebsite(startUrl, maxDepth = 2) {
        const visitedUrls = new Set();
        const results = {
            crawledUrls: [],
            emails: new Set(),
            phones: new Set(),
            sensitiveKeywords: new Set()
        };

        console.log(`[CrawlerService] Starting crawl at ${startUrl} with depth ${maxDepth}`);
        await this._crawlUrl(startUrl, 0, maxDepth, visitedUrls, results);

        return {
            crawledUrls: results.crawledUrls,
            emails: Array.from(results.emails),
            phones: Array.from(results.phones),
            sensitiveKeywords: Array.from(results.sensitiveKeywords)
        };
    }

    async _crawlUrl(url, currentDepth, maxDepth, visitedUrls, results) {
        if (currentDepth > maxDepth) return;

        // Normalize URL (very basic normalization to avoid simple duplicates)
        const normalizedUrl = url.split('#')[0].replace(/\/$/, '');

        if (visitedUrls.has(normalizedUrl)) return;
        visitedUrls.add(normalizedUrl);

        try {
            console.log(`[CrawlerService] Crawling: ${normalizedUrl} (Depth: ${currentDepth})`);
            const response = await this.limit(() => axios.get(normalizedUrl, { timeout: 10000 }));
            
            const html = response.data;
            const $ = cheerio.load(html);
            const bodyText = $('body').text();

            results.crawledUrls.push(normalizedUrl);

            // Extract entities
            const parsed = parserService.parseAll(bodyText);
            parsed.emails.forEach(e => results.emails.add(e));
            parsed.phones.forEach(p => results.phones.add(p));
            parsed.keywords.forEach(k => results.sensitiveKeywords.add(k));

            // Extract links for next depth
            if (currentDepth < maxDepth) {
                const links = [];
                $('a').each((i, el) => {
                    const href = $(el).attr('href');
                    if (href && href.startsWith('http')) {
                        links.push(href);
                    } else if (href && href.startsWith('/')) {
                        // Handle relative links based on origin
                        try {
                            const origin = new URL(normalizedUrl).origin;
                            links.push(`${origin}${href}`);
                        } catch(e) {}
                    }
                });

                // Dedup links before pushing to the queue
                const uniqueLinks = [...new Set(links)];

                // Queue next level crawls
                const tasks = uniqueLinks.map(link => 
                    this._crawlUrl(link, currentDepth + 1, maxDepth, visitedUrls, results)
                );
                await Promise.all(tasks);
            }

        } catch (error) {
            console.warn(`[CrawlerService] Failed to crawl ${normalizedUrl}: ${error.message}`);
        }
    }
}

module.exports = new CrawlerService();
