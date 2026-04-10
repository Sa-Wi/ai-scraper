# Project Spec: Bali Hotel AI Content Agent

## Deskripsi Proyek
Membangun sistem AI Agent otomatis yang mengumpulkan data hotel di Bali, mengubahnya menjadi konten blog yang menarik dengan gaya bahasa sopan dan santai, serta mempostingnya secara berkala ke aplikasi mobile dan media sosial.

## Fitur Utama
1. **Scraper Data Hotel Bali**
   - Mengambil informasi hotel (nama, harga, fasilitas, lokasi) dari sumber terpercaya.
   - Fokus area: Bali (Seminyak, Ubud, Canggu, dll).

2. **AI Content Engine**
   - **Teks**: Menggunakan AI (Gemini/OpenAI) untuk menulis blog post unik.
   - **Gambar**: Menggunakan AI untuk generate visual pendukung atau optimasi gambar hotel.
   - **Tone**: Sopan dan santai (e.g., "Halo sobat traveler! Cek deh hotel kece di Ubud ini...").

3. **Automation & Posting**
   - Jadwal posting otomatis setiap 2 jam.
   - Target: Internal mobile app (React Native/Lynx) dan 2 platform Sosial Media (e.g., Instagram & Twitter/X).

## Rencana Kerja
1. **Fase 1: Setup & Scraping**
   - Inisialisasi struktur folder.
   - Implementasi script scraping sederhana untuk data hotel.
2. **Fase 2: Integrasi AI**
   - Setup API AI (OpenAI/Gemini).
   - Prompt engineering untuk konten blog bahasa Indonesia.
3. **Fase 3: Aplikasi Mobile**
   - Build UI dasar menggunakan React Native atau Lynx untuk menampilkan feed blog.
4. **Fase 4: Automation & Sosmed**
   - Setup Github Actions atau CRON Job untuk automation.
   - Integrasi API sosial media.

## Struktur Folder (Rencana)
- `agent/`: Logika scraping, AI, dan scheduler.
- `mobile/`: Project React Native atau Lynx.
- `docs/`: Dokumentasi tambahan.
- `assets/`: Aset desain dan static images.
