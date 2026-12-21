# MejaRakit Video (Short 9:16 & Video Panjang 16:9)

Aplikasi web **Meja Persiapan Video** berbasis **React + Vite + Tailwind CSS + TypeScript** untuk merencanakan alur, memilih referensi musik/klip gratis, mengumpulkan Multi-BGM & aset, serta mengekspor paket berurutan sebelum dirakit di **VN Video Editor** atau **DaVinci Resolve**.

## Fitur Utama
- **Pita Alur 5 Langkah (`1 → 2 → 3 → 4 → 5`):** Selalu jelas tahap mana yang sedang dikerjakan.
- **Multi-Proyek & Format Fleksibel:** Simpan banyak proyek sekaligus (IndexedDB), dukung **Short 9:16 (60–90 detik)** dan **Video Panjang 16:9 (15–30 menit)** dengan 3 Template Cepat (*Short*, *Video Panjang*, *Storytelling*).
- **Mode Form Sederhana ↔ Mode Markdown (`.md`):** Isi scene lewat form rapi atau tempel naskah `.md` dengan pemisah `---` (sinkron otomatis).
- **Referensi Gratis Lengkap:** 8 sumber **Musik & SFX Gratis** (dengan 4 tombol salin kata kunci mood: *Intro*, *Narasi Utama*, *Penutup*, *SFX*) + 5 sumber **Video & Foto Gratis** + tombol 1-klik **Cari Pexels / Pixabay** otomatis sesuai rasio 9:16 / 16:9.
- **Koleksi Multi-BGM Proyek + Sub-Klip Scene:** Drop beberapa lagu BGM (`00_bgm_01_...`) dan multi-file per scene (`01_`, `02a_`, `02b_`), lengkap dengan checklist kesiapan (`Visual`, `VO`, `BGM/SFX`), tombol **Salin Chapter YouTube**, dan tautan cepat ke **Edge-TTS Studio** (`http://127.0.0.1:8765`).
- **4 Pilihan Tema:** *Aurora Hijau-Biru* (animasi halus), *Langit Pagi*, *Aurora Malam*, dan *Gelap Klasik*.

## Cara Menjalankan di Lokal

```bash
npm install
npm run dev
```

Atau klik dua kali `Jalankan_Scene_Board.bat` / shortcut di Desktop Anda.

## Cadangan Penomoran Folder Lokal (`urutkan.js`)

```bash
node scripts/urutkan.js ./folder-aset-mentah
```

## Contoh CLI Edge-TTS (`id-ID-ArdiNeural`)

```bash
python -m edge_tts --voice id-ID-ArdiNeural --text "Teks narasi VO di sini" --write-media 01_vo_narasi.mp3
```
