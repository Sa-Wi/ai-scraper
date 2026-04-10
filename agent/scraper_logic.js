const FirecrawlApp = require('@mendable/firecrawl-js').default;
const fs = require('fs');
require('dotenv').config();

const app = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY });

async function findBaliHotels(area = 'Seminyak') {
    console.log(`[SCRAPER] Mencari hotel di area: ${area}...`);
    try {
        const searchResult = await app.search(`best hotels in ${area} Bali with prices and facilities`, {
            limit: 5,
            scrapeOptions: {
                formats: ['json'],
                jsonOptions: {
                    schema: {
                        type: "object",
                        properties: {
                            hotels: {
                                type: "array",
                                items: {
                                    type: "object",
                                    properties: {
                                        name: { type: "string" },
                                        price: { type: "string" },
                                        facilities: { type: "array", items: { type: "string" } },
                                        location: { type: "string" }
                                    },
                                    required: ["name", "price", "facilities"]
                                }
                            }
                        }
                    }
                }
            }
        });

        if (!searchResult.success) {
            throw new Error(`Gagal mencari hotels: ${searchResult.error}`);
        }

        // Flatten the results from multiple search pages
        let allHotels = [];
        if (Array.isArray(searchResult.data)) {
            searchResult.data.forEach(result => {
                if (result.json && Array.isArray(result.json.hotels)) {
                    allHotels = [...allHotels, ...result.json.hotels];
                }
            });
        }

        const data = {
            hotels: allHotels.map(h => ({
                ...h,
                location: h.location || area,
                facilities: h.facilities || []
            }))
        };

        const fileName = `hotels_${area.toLowerCase()}.json`;
        fs.writeFileSync(fileName, JSON.stringify(data, null, 2));
        
        console.log(`[SCRAPER] Berhasil! Data hotel di ${area} disimpan ke ${fileName}`);
        return data;
    } catch (error) {
        console.error('Scraper Logic Error:', error.message);
        return { hotels: [] };
    }
}

module.exports = { findBaliHotels };
