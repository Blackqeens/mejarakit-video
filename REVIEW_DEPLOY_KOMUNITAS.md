# Review & Checklist Deploy Komunitas — MejaRakit Video

Dokumen ini dibuat sebagai bahan **tinjauan ulang (review)** sebelum aplikasi **MejaRakit Video** dibagikan ke komunitas melalui **GitHub + Vercel (Gratis)** agar aplikasi berjalan stabil, aman, dan tidak mengalami kendala saat dipakai banyak orang.

---

## 1. Identitas & Status Proyek Saat Ini

* **Nama Aplikasi:** MejaRakit Video
* **Lokasi Folder Lokal:** `C:\Users\Dea Permadi\.gemini\antigravity\scratch\markdown-scene-board`
* **Teknologi:** React 19 + Vite 6 + Tailwind CSS v4 + TypeScript + JSZip + IndexedDB
* **Status Build Terakhir:**
  * `npm run lint` (ESLint) → **Lulus (0 error, 0 warning)**
  * `npm run build` (`tsc -b && vite build`) → **Lulus (0 error TypeScript)**
* **Sifat Aplikasi:** 100% *static frontend* (berjalan penuh di browser pengguna, tanpa server backend/database berbayar).

---

## 2. Fungsi Tiap Bagian & File Penting

| File / Bagian | Fungsi Utama | Status untuk Online |
| :--- | :--- | :---: |
| `src/App.tsx` | Pengatur utama alur bertahap (`1 > 2 > 3 > 4 > 5`), mode lihat semua, multi-proyek, & auto-save. | Aman |
| `src/components/Header.tsx` | Bar judul, pilih/buat/hapus proyek, format 9:16 vs 16:9, 4 tema, & tombol ekspor. | Perlu rapikan link `Buka Edge-TTS` |
| `src/components/FlowStepper.tsx` | Navigasi interaktif 5 langkah dengan panah `>` dan indikator progres. | Aman |
| `src/components/EditorPanel.tsx` | Langkah 1: Editor `.md` (tinggi otomatis penuh, tidak terpotong) + Mode Form + Import `.md` + 3 Template. | Aman |
| `src/components/MoodMusicPanel.tsx` | Langkah 2: Auto-deteksi mood dari `.md`, 8 situs musik gratis, 4 tombol cari/salin mood, & Koleksi Multi-BGM. | Aman |
| `src/components/SceneBoard.tsx` & `SceneCard.tsx` | Langkah 3 & 4: Cari Pexels/Pixabay 1-klik, Salin VO, Drag & Drop aset (sub-klip `01_`, `02a_`, `02b_`), & ceklis kesiapan. | Aman |
| `src/utils/db.ts` | Penyimpanan otomatis di **IndexedDB** browser masing-masing pengguna (data tiap anggota komunitas terpisah total). | Aman |
| `src/utils/exporter.ts` | Ekspor `urutan_vn.txt`, `chapters_youtube.txt`, dan paket `.zip` berurutan (termasuk Multi-BGM `00_bgm_...`). | Aman |
| `src/data/presets.ts` | Daftar 4 preset audio, 4 tema, 8 situs musik, 5 situs video/foto, & 3 template contoh. | Aman |

---

## 3. Audit Risiko & Hal yang Harus Dirapikan Sebelum Share ke Komunitas

1. **Tombol `Buka Edge-TTS` (`http://127.0.0.1:8765`):**
   * *Dampak jika dibiarkan:* **Tidak membuat app crash**, tetapi saat diklik oleh anggota komunitas di perangkat mereka, halaman tidak akan terbuka karena alamat `127.0.0.1` hanya ada di laptop Anda.
   * *Tindakan sebelum deploy:* Sembunyikan tombol ini di versi publik **atau** ganti ke URL Edge-TTS online (Hugging Face Spaces) jika nanti sudah di-deploy.
2. **Belum Ada File `.gitignore`:**
   * *Dampak jika dibiarkan:* Folder `node_modules/` (ratusan MB) bisa ikut ter-upload ke GitHub.
   * *Tindakan sebelum deploy:* Tambahkan `.gitignore` untuk mengecualikan `node_modules/`, `dist/`, dan file `.bat` lokal.
3. **Kapasitas Browser saat Ekspor ZIP File Besar:**
   * *Catatan untuk anggota komunitas:* Karena ZIP dibuat di browser (tanpa server), sangat lancar untuk gambar, audio MP3/WAV, dan klip pendek. Untuk video panjang berdurasi 30 menit berukuran bergiga-giga di HP RAM kecil, disarankan tetap memakai **Unduh Manifest (`.txt`)** agar tidak memberatkan RAM HP.
4. **Privasi & Keamanan Data Komunitas:**
   * Semua naskah dan file yang di-drop oleh anggota komunitas **hanya tersimpan di browser mereka sendiri** (tidak dikirim ke internet/server mana pun).

---

## 4. Checklist Pengujian Mandiri Sebelum Deploy (Di `http://localhost:5173`)

Coba cek satu per satu di browser Anda sekarang:
- [ ] Buka `http://localhost:5173` → pastikan tampilan **Aurora Hijau-Biru** muncul dan 4 tombol tema bisa diganti dengan mulus.
- [ ] Klik **+ Proyek Kosong Baru** → pastikan kartu sambutan 3 tombol muncul jelas (tidak langsung penuh teks contoh).
- [ ] Uji **Langkah 1 (`Naskah / .md`)**: coba *Upload / Import `.md`* atau klik salah satu *Template Cepat*, pastikan kotak teks memanjang penuh ke bawah tanpa terpotong, dan coba pindah ke **Mode Form**.
- [ ] Klik **`Lanjut ke Langkah 2 >`**: pastikan **Audio & Mood Preset** otomatis menebak mood dari naskah, 4 tombol **Cari di Pixabay Music** & **8 situs musik** berfungsi, dan coba drop 1–2 file audio ke **Koleksi Multi-BGM**.
- [ ] Klik **`Lanjut ke Langkah 3 >`**: coba tombol **Cari Pexels**, **Cari Pixabay**, dan **Salin Teks VO**.
- [ ] Klik **`Lanjut ke Langkah 4 >`**: coba drop 2 file ke 1 scene (pastikan nama otomatis jadi `01a_...` & `01b_...`), dan centang ceklis `Visual / VO / BGM`.
- [ ] Klik **`Lanjut ke Langkah 5 >`**: coba **Salin Chapter YouTube**, **Unduh Manifest (`.txt`)**, dan **Ekspor Paket Berurutan (`.zip`)** lalu buka file ZIP-nya untuk memastikan urutan nama file sesuai.
- [ ] Tutup tab browser lalu buka ulang `http://localhost:5173` → pastikan proyek & file aset tetap tersimpan utuh.

---

## 5. Ringkasan Langkah Deploy Gratis (GitHub → Vercel)

1. Rapikan 2 hal persiapan di bagian 3 (`.gitignore` + penyesuaian tombol `Buka Edge-TTS` & opsional nama komunitas).
2. Buat repositori baru di **GitHub** (`https://github.com/new`), misal bernama `mejarakit-video`.
3. Upload / push kode proyek ke GitHub.
4. Login ke **Vercel** (`https://vercel.com`) menggunakan akun GitHub → klik **Add New Project** → pilih `mejarakit-video` → biarkan pengaturan default (**Framework: Vite**, **Build Command: `npm run build`**, **Output Directory: `dist`**) → klik **Deploy**.
5. Salin link publik (`https://mejarakit-video.vercel.app`) dan bagikan ke komunitas!

---

## 6. Prompt Cepat untuk Melanjutkan di Chat Baru

> Baca file `C:\Users\Dea Permadi\.gemini\antigravity\scratch\markdown-scene-board\REVIEW_DEPLOY_KOMUNITAS.md`, lalu bantu saya merapikan persiapan deploy (`.gitignore` dan penyesuaian tombol Edge-TTS) agar siap di-upload ke GitHub & Vercel.
