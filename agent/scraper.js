const { findBaliHotels } = require('./scraper_logic');

async function main() {
    const area = process.argv[2] || 'Seminyak';
    await findBaliHotels(area);
}

main();
