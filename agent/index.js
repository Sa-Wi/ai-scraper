const cron = require('node-cron');
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { findBaliHotels } = require('./scraper_logic');
const { generateBlogArticle } = require('./generator_logic');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// ── Agent status tracker ───────────────────────────────────────────────────
let agentStatus = {
    isRunning: false,
    lastRun: null,
    nextRun: 'Every 2 hours (on the hour)',
    totalArticles: 0,
    lastArticleTitle: null,
};

// ── API: Status Agent ──────────────────────────────────────────────────────
app.get('/api/status', (req, res) => {
    const draftDir = path.join(__dirname, '../draft_konten');
    let totalArticles = 0;
    if (fs.existsSync(draftDir)) {
        totalArticles = fs.readdirSync(draftDir).filter(f => f.endsWith('.md')).length;
    }
    res.json({ ...agentStatus, totalArticles });
});

// ── API: Daftar Artikel ────────────────────────────────────────────────────
app.get('/api/articles', (req, res) => {
    const draftDir = path.join(__dirname, '../draft_konten');
    if (!fs.existsSync(draftDir)) {
        return res.json([]);
    }
    const files = fs.readdirSync(draftDir)
        .filter(f => f.endsWith('.md'))
        .sort((a, b) => b.localeCompare(a)); // newest first

    const articles = files.map(file => {
        const filePath = path.join(draftDir, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');
        const title = lines.find(l => l.startsWith('# '))?.replace('# ', '') || file;
        const stat = fs.statSync(filePath);
        return {
            id: file.replace('.md', ''),
            filename: file,
            title: title.trim(),
            content: content,
            createdAt: stat.birthtime,
        };
    });
    res.json(articles);
});

// ── API: Get Single Article ────────────────────────────────────────────────
app.get('/api/articles/:id', (req, res) => {
    const filePath = path.join(__dirname, '../draft_konten', `${req.params.id}.md`);
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'Article not found' });
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    res.json({ id: req.params.id, content });
});

/**
 * SIMULASI: Posting ke Aplikasi Utama
 */
async function postToApp(content) {
    console.log('🚀 [APP] Posting konten ke halaman utama aplikasi...');
    // Di sini biasanya ada axios.post('https://api.myapp.com/posts', { content })
    return { success: true, url: 'https://myapp.com/blog/bali-hotel-promo' };
}

/**
 * SIMULASI: Sharing ke Media Sosial
 */
async function shareToSocialMedia(postUrl) {
    console.log('📱 [INSTAGRAM] Membagikan postingan ke feed...');
    console.log('🐦 [TWITTER/X] Membagikan link ke thread...');
    // Simulasi delay API
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('✅ Berhasil dibagikan ke 2 platform media sosial.');
}

/**
 * ALUR UTAMA AGENT
 */
async function autoRunWorkflow() {
    agentStatus.isRunning = true;
    console.log(`\n--- Workflow Dimulai: ${new Date().toLocaleString()} ---`);
    try {
        // 1. Scraping
        const area = 'Seminyak';
        await findBaliHotels(area);

        // 2. Generate Content
        const jsonPath = `./hotels_${area.toLowerCase()}.json`;
        const article = await generateBlogArticle(jsonPath);

        // 3. Post to App
        const appPost = await postToApp(article);

        // 4. Share to Social Media
        await shareToSocialMedia(appPost.url);

        agentStatus.lastRun = new Date().toISOString();
        agentStatus.isRunning = false;
        console.log('--- Workflow Selesai dengan Sukses ---');
    } catch (error) {
        agentStatus.isRunning = false;
        console.error('❌ Error dalam Workflow:', error.message);
    }
}

// PENJADWALAN (Cron Job)
// Format: 0 */2 * * * (Setiap 2 jam)
cron.schedule('0 */2 * * *', () => {
    autoRunWorkflow();
});

// Jalankan sekali saat start untuk testing/verifikasi
autoRunWorkflow();

/**
 * SERVER HTTP (Akses via Render/Railway)
 */
app.get('/', (req, res) => {
    res.send('AI Agent Bali Hotel is Running! Next Run: Every 2 Hours.');
});

app.listen(PORT, () => {
    console.log(`Server aktif di port ${PORT}. AI Agent siap bekerja secara otomatis!`);
});
