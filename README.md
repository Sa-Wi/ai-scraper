# Bali Hotel AI Content Agent 🌴🤖

Proyek ini adalah sistem AI Agent otomatis yang dirancang untuk membantu promosi rental mobil (Toyota Alphard) dengan cara membagikan konten hotel menarik di Bali secara otomatis menggunakan teknologi AI terbaru.

## 🧠 Apa yang Dilakukan AI dalam Proyek Ini?

Sistem ini menggunakan dua jenis AI utama untuk bekerja secara otonom:

1.  **AI Scraper (Firecrawl):** Digunakan untuk mencari hotel terbaik di Bali. AI ini tidak memerlukan selector manual; cukup berikan perintah bahasa manusia (seperti "best hotels in Seminyak"), dan AI akan mengekstrak data terstruktur (nama, harga, fasilitas) secara otomatis.
2.  **Content Generator (Gemini AI):** Menggunakan model **Gemini 3 Flash** untuk membaca data hotel hasil scraping dan menulis artikel blog yang menarik dalam Bahasa Indonesia. AI dikonfigurasi untuk merekomendasikan rental mobil mewah (Toyota Alphard) di setiap postingannya.
3.  **Automated Agent:** Menggunakan scheduler (Cron Job) untuk menjalankan seluruh proses ini setiap **2 jam** tanpa intervensi manusia.

---

## 🛠️ Cara Install dan Menjalankan

Ikuti langkah-langkah berikut untuk menjalankan sistem di komputer lokal Anda:

### 1. Prasyarat
- Pastikan Anda sudah menginstall [Node.js](https://nodejs.org/) (versi 18 ke atas).
- Anda memerlukan API Key untuk:
    - [Firecrawl](https://www.firecrawl.dev/) (untuk scraping).
    - [Google AI Studio](https://aistudio.google.com/) (untuk Gemini API).

### 2. Instalasi Dependensi
Buka terminal Anda dan jalankan perintah berikut untuk meng-install dependensi bagian Backend (Agent) dan Frontend (React Web):

```bash
# Install library untuk agent
cd agent
npm install

# Kembali ke root dan masuk ke folder frontend
cd ..
cd frontend
npm install

# (Opsional) Kembali ke root
cd ..
```

### 3. Konfigurasi Environment
Buat file baru bernama `.env` di dalam folder `agent/` (atau salin dari `.env.example`). Isi dengan API Key Anda:

```env
GEMINI_API_KEY=isi_key_gemini_anda
FIRECRAWL_API_KEY=isi_key_firecrawl_anda
```

### 4. Menjalankan Project (Frontend + Backend)
Kini Anda bisa menjalankan Web Dashboard (React) dan AI Agent (Node.js) secara bersamaan langsung dari root direktori! Jalankan:

```bash
# Pastikan Anda berada di root folder (ai-scraper)
npm run dev:all
```
Maka:
- **Web Dashboard** akan menyala di `http://localhost:5173`.
- **AI Agent API** akan menyala di belakang layar (port 3000) dan mulai melakukan otomatisasi konten sesuai jadwal.

---

## 📋 Struktur Folder
- `/agent`: Inti dari AI Agent (Scraping, Content Generation, REST API, dan Scheduler Automation).
- `/frontend`: Web Dashboard interaktif menggunakan React.js + Vite untuk memantau feed artikel dan status agent.
- `/draft_konten`: Tempat menyimpan hasil artikel (.md) yang dibuat secara otomatis oleh AI.

## 📈 Monitoring & Dashboard
Anda tak perlu lagi memantau log murni lewat terminal. Buka saja `http://localhost:5173` di browser Anda untuk melihat **Live Feed Dashboard**, di mana Anda bisa memantau status mesin AI serta membaca artikel yang baru saja di-generate secara real-time.

## 🚀 Fitur Saat Ini
- [x] Pencarian hotel otomatis via Firecrawl AI.
- [x] Penulisan artikel blog otomatis via Gemini 3 Flash.
- [x] Penjadwalan otomatis setiap 2 jam.
- [x] Simulasi posting ke Social Media (Instagram & Twitter).

