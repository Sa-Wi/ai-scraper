// const { GoogleGenAI } = require('@google/genai');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// const genAI = new GoogleGenAI({ 
//     apiKey: process.env.GEMINI_API_KEY,
//     apiVersion: 'v1'
// });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function callGemini(prompt) {
    console.log('--- Menghubungi Gemini AI untuk generate konten ---');
    try {
        // Inisialisasi model terlebih dahulu
        const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" }); // Gunakan versi stabil 1.5 atau 2.0 jika tersedia

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
        
    } catch (error) {
        console.error('Gemini Error:', error.message);
        // Fallback jika API bermasalah
        return "Simulasi artikel AI: Hotel ini sangat nyaman dan cocok untuk liburan keluarga di Bali. Kami sarankan sewa mobil Alphard untuk kenyamanan maksimal.";
    }
}

async function generateBlogArticle(jsonFile) {
    if (!fs.existsSync(jsonFile)) return "Data hotel tidak ditemukan.";
    const data = JSON.parse(fs.readFileSync(jsonFile));
    const hotels = data.hotels || [];

    if (!Array.isArray(hotels) || hotels.length === 0) {
        console.log('⚠️ Tidak ada data hotel untuk dibuatkan artikel.');
        return "Tidak ada data hotel yang ditemukan.";
    }

    let articleContent = `# Update Rekomendasi Liburan Bali\n\n`;
    articleContent += `Halo travelers! Kami baru saja mengupdate daftar penginapan kece di Bali. Simak yuk! 🌴\n\n`;

    for (const hotel of hotels) {
        console.log(`Processing Content for: ${hotel.name}`);
        
        const prompt = `
        Tuliskan satu paragraf blog post singkat dan menarik dalam Bahasa Indonesia tentang hotel: ${hotel.name}.
        Lokasi: ${hotel.location || 'Bali'}.
        Harga: ${hotel.price}.
        Fasilitas: ${(hotel.facilities || []).join(', ')}.
        
        Gunakan gaya bahasa yang SOPAN tapi SANTAI. 
        Di akhir paragraf, tambahkan saran bahwa mobil rental yang paling cocok untuk menginap di sini adalah "Toyota Alphard" agar perjalanan lebih mewah.
        
        Jangan berikan salam pembuka/penutup, langsung isi kontennya saja.
        `;

        const segment = await callGemini(prompt);
        articleContent += `## ${hotel.name}\n${segment}\n\n`;
        articleContent += `> **Saran Visual:** [Ilustrasi lobby ${hotel.name} dengan Toyota Alphard putih di depannya]\n\n`;
        articleContent += `---\n\n`;
    }

    const outputPath = path.join(__dirname, '../draft_konten', `artikel_bali_${Date.now()}.md`);
    fs.writeFileSync(outputPath, articleContent);
    console.log(`\n✅ Artikel berhasil disimpan di: ${outputPath}`);
    return articleContent;
}

module.exports = { generateBlogArticle };
