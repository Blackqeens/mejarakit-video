import type { AudioPreset, PresetId, ThemeId } from '../types';

export const THEME_OPTIONS: { id: ThemeId; label: string }[] = [
  { id: 'aurora-light', label: 'Aurora Hijau-Biru' },
  { id: 'sky', label: 'Langit Pagi' },
  { id: 'aurora-dark', label: 'Aurora Malam' },
  { id: 'dark', label: 'Gelap Klasik' },
];

export const AUDIO_PRESETS: Record<PresetId, AudioPreset> = {
  edukasi_kesehatan: {
    id: 'edukasi_kesehatan',
    name: 'Edukasi & Kesehatan',
    genre: 'Light acoustic pop',
    bpm: '95–105 BPM',
    ducking: '10%–15%',
    transition: 'Dissolve / fade 0.5s',
    subtitleNote: 'Subtitle Indonesia di bawah (aman dari UI Reels/Shorts)',
    pace: '~140 kata/menit',
    paceWpm: 140,
    defaultSfx: 'Soft pop / whoosh halus',
    searchKeywords: {
      intro: 'upbeat acoustic guitar intro bright positive royalty free',
      main: 'light acoustic pop soft background loop narration royalty free',
      outro: 'warm acoustic guitar uplifting outro royalty free',
      sfx: 'soft pop whoosh transition gentle chime',
    },
    summary:
      'Light acoustic pop, 95–105 BPM, BGM 10%–15% saat VO, dissolve/fade 0.5s, pace ~140 kata/menit.',
  },
  checklist_produktivitas: {
    id: 'checklist_produktivitas',
    name: 'Checklist & Produktivitas',
    genre: 'Lo-fi / piano ambient',
    bpm: '80–95 BPM',
    ducking: '10%–15%',
    transition: 'Dissolve / fade 0.5s',
    subtitleNote: 'Subtitle Indonesia di bawah + poin checklist singkat di layar',
    pace: '~135 kata/menit',
    paceWpm: 135,
    defaultSfx: 'Soft click / checkmark SFX',
    searchKeywords: {
      intro: 'lofi chill beat clean intro focus royalty free',
      main: 'lofi piano ambient study productivity background loop',
      outro: 'calm chillhop piano outro relaxing royalty free',
      sfx: 'soft mouse click checkmark ding UI notification',
    },
    summary:
      'Lo-fi / piano ambient, 80–95 BPM, BGM 10%–15% saat VO, soft click/checkmark SFX tiap poin.',
  },
  bisnis_teknologi: {
    id: 'bisnis_teknologi',
    name: 'Bisnis & Teknologi',
    genre: 'Corporate ambient / synth minimalis',
    bpm: '100–115 BPM',
    ducking: '8%–12%',
    transition: 'Dissolve / fade 0.5s',
    subtitleNote: 'Subtitle Indonesia di bawah, font sans-serif tegas',
    pace: '~145 kata/menit',
    paceWpm: 145,
    defaultSfx: 'Minimal tech click / subtle whoosh',
    searchKeywords: {
      intro: 'modern corporate tech synth intro energetic clean',
      main: 'minimal corporate ambient background documentary tech',
      outro: 'inspiring futuristic corporate synth outro',
      sfx: 'minimal tech click subtle swipe digital whoosh',
    },
    summary:
      'Corporate ambient / synth minimalis, 100–115 BPM, BGM 8%–12% saat VO agar narasi terdengar tajam.',
  },
  reflektif_cerita: {
    id: 'reflektif_cerita',
    name: 'Reflektif & Cerita',
    genre: 'Acoustic guitar / piano',
    bpm: '65–85 BPM',
    ducking: '10%–15%',
    transition: 'Dissolve / fade 0.5s',
    subtitleNote: 'Subtitle Indonesia di bawah, tempo jeda lebih tenang',
    pace: '~125 kata/menit',
    paceWpm: 125,
    defaultSfx: 'Room tone tipis / ambiance lembut',
    searchKeywords: {
      intro: 'soft emotional piano solo gentle storytelling intro',
      main: 'warm acoustic guitar ambient reflective storytelling background',
      outro: 'hopeful cinematic piano strings soft ending',
      sfx: 'soft room tone gentle rain ambiance subtle wind',
    },
    summary:
      'Acoustic guitar / piano, 65–85 BPM, BGM 10%–15% saat VO, ditambah room tone tipis agar hangat.',
  },
};

export const PRESET_LIST: AudioPreset[] = Object.values(AUDIO_PRESETS);

export const MUSIC_REFERENCES = [
  {
    name: 'YouTube Audio Library',
    url: 'https://studio.youtube.com/',
    tag: 'Aman Monetisasi',
    note: 'Gratis resmi YouTube, banyak pilihan mood & durasi.',
  },
  {
    name: 'Pixabay Music',
    url: 'https://pixabay.com/music/',
    tag: 'Bebas Hak Cipta',
    note: 'Banyak BGM acoustic, lo-fi, ambient & corporate.',
  },
  {
    name: 'Mixkit Music',
    url: 'https://mixkit.co/free-stock-music/',
    tag: 'Tanpa Atribusi',
    note: 'Musik latar siap pakai untuk video pendek & panjang.',
  },
  {
    name: 'Mixkit SFX',
    url: 'https://mixkit.co/free-sound-effects/',
    tag: 'Efek Suara',
    note: 'Whoosh, click, pop, chime & transisi gratis.',
  },
  {
    name: 'FreePD',
    url: 'https://freepd.com/',
    tag: 'Public Domain CC0',
    note: '100% bebas klaim & tanpa perlu kredit.',
  },
  {
    name: 'Uppbeat (Free)',
    url: 'https://uppbeat.io/',
    tag: 'Gaya YouTuber',
    note: 'Musik modern berkualitas tinggi (kuota gratis bulanan).',
  },
  {
    name: 'Incompetech',
    url: 'https://incompetech.com/music/royalty-free/music.html',
    tag: 'Storytelling',
    note: 'Ribuan musik edukasi/dokumenter (cukup cantumkan kredit).',
  },
  {
    name: 'Freesound',
    url: 'https://freesound.org/',
    tag: 'Ambiance & SFX',
    note: 'Room tone, hujan, kafe, ketikan keyboard untuk video panjang.',
  },
];

export const VISUAL_REFERENCES = [
  {
    name: 'Pexels Video & Foto',
    url: 'https://www.pexels.com/videos/',
    note: 'B-roll vertikal 9:16 & horizontal 16:9 HD gratis.',
  },
  {
    name: 'Pixabay Video & Foto',
    url: 'https://pixabay.com/videos/',
    note: 'Klip stok, ilustrasi & animasi latar bebas hak cipta.',
  },
  {
    name: 'Mixkit Stock Video',
    url: 'https://mixkit.co/free-stock-video/',
    note: 'Klip sinematik gratis tanpa watermark.',
  },
  {
    name: 'Coverr',
    url: 'https://coverr.co/',
    note: 'Video latar modern untuk topik bisnis & teknologi.',
  },
  {
    name: 'Unsplash',
    url: 'https://unsplash.com/',
    note: 'Foto resolusi tinggi untuk slide & thumbnail.',
  },
];

export const SAMPLE_SHORT_9_16 = `# Hook — Masalah Minum Air Pagi Hari
Visual: Close-up tangan menuang air putih bening ke gelas kaca di meja dekat jendela pagi (9:16)
Audio: BGM 1 — Light acoustic pop 100 BPM (BGM 12%)
VO: Pernah merasa baru bangun tidur tapi badan sudah lemas dan susah fokus? Ternyata penyebabnya bisa sesederhana kurang cairan sejak malam hari.
Keyword: pouring glass of water morning sunlight
Durasi: 12 detik
SFX: Suara tuangan air lembut + soft pop

---

# Masalah — Efek Dehidrasi Ringan
Visual: B-roll orang menguap di depan laptop sambil memegang kepala, transisi dissolve 0.5s
Audio: BGM 1 — Light acoustic pop 100 BPM (BGM 12%)
VO: Selama tidur tujuh sampai delapan jam, tubuh tetap kehilangan cairan lewat napas dan keringat. Akibatnya otak terasa lambat di pagi hari.
Keyword: tired person working laptop morning desk
Durasi: 15 detik
SFX: Subtle whoosh transisi

---

# Solusi 1 — Satu Gelas Sebelum Kopi
Visual: Teks overlay "1. Minum 300ml sebelum kopi" + klip orang tersenyum minum air putih di dapur terang
Audio: BGM 1 — Light acoustic pop 100 BPM (BGM 12%)
VO: Kebiasaan pertama yang paling mudah: minum satu gelas air putih sekitar tiga ratus mililiter sebelum menyentuh kopi atau sarapan.
Keyword: healthy person drinking water kitchen bright
Durasi: 15 detik
SFX: Soft checkmark ding

---

# Solusi 2 — Siapkan Botol di Samping Tempat Tidur
Visual: Botol tumbler minimalis di meja samping tempat tidur, close-up tangan mengambil botol
Audio: BGM 2 — Warm acoustic guitar (BGM 12%)
VO: Supaya tidak lupa besok pagi, siapkan tumbler berisi air di meja samping tempat tidur malam ini. Begitu alarm berbunyi, Anda langsung punya pengingat visual.
Keyword: water bottle bedside table minimalist morning
Durasi: 15 detik
SFX: Soft click

---

# Penutup & CTA
Visual: Orang terlihat segar membuka tirai jendela pagi + teks bawah "Simpan & coba besok pagi!"
Audio: BGM 2 — Fade out 0.5s di akhir
VO: Coba rutinitas sederhana ini selama tujuh hari dan rasakan bedanya di jam kerja pagi. Simpan video ini supaya tidak lupa, dan tulis di komentar jam berapa Anda biasa bangun!
Keyword: happy person opening curtains morning sunlight
Durasi: 15 detik
SFX: Soft chime penutup`;

export const SAMPLE_LONG_16_9 = `# Intro & Hook — Kenapa Fokus Cepat Habis?
Visual: Montage meja kerja berantakan, notifikasi HP, lalu transisi ke ruang kerja rapi (16:9)
Audio: BGM 1 (Intro) — Corporate ambient 105 BPM (BGM 10%)
VO: Pernah duduk di depan meja selama tiga jam tapi merasa tidak ada pekerjaan besar yang benar-benar selesai? Di video ini kita akan membedah lima sistem fokus sederhana yang bisa langsung Anda terapkan hari ini.
Keyword: focused person working modern desk office
Durasi: 2 menit
SFX: Subtle whoosh + soft chime

---

# Bab 1 — Jebakan Multitasking
Visual: Split screen orang membuka banyak tab browser + grafik sederhana penurunan fokus
Audio: BGM 2 (Narasi Utama) — Lo-fi / ambient tenang 90 BPM (BGM 10%)
VO: Otak manusia sebenarnya tidak melakukan multitasking, melainkan berpindah-pindah tugas dengan sangat cepat. Setiap perpindahan meninggalkan residu perhatian yang menguras energi mental Anda.
Keyword: busy laptop multiple screens workspace
Durasi: 3 menit
SFX: Soft click transisi

---

# Bab 2 — Aturan 1 Prioritas Pagi
Visual: Close-up menulis 1 tugas utama di buku catatan sebelum membuka HP
Audio: BGM 2 (Narasi Utama) — Lo-fi / ambient tenang 90 BPM (BGM 10%)
VO: Sebelum mengecek pesan atau media sosial, tentukan satu tugas paling penting hari ini. Selesaikan atau mulai minimal tiga puluh menit pertama hanya untuk satu hal tersebut.
Keyword: writing notebook morning coffee desk
Durasi: 3 menit
SFX: Soft pen scratch / checkmark

---

# Bab 3 — Blok Waktu 50 Menit + Istirahat 10 Menit
Visual: Timer meja berjalan + klip orang bekerja tenang lalu peregangan ringan
Audio: BGM 2 (Narasi Utama) — Lo-fi / ambient tenang 90 BPM (BGM 10%)
VO: Bekerja terus-menerus tanpa jeda justru menurunkan kualitas keputusan. Gunakan blok lima puluh menit fokus penuh tanpa notifikasi, lalu istirahat sepuluh menit jauh dari layar.
Keyword: timer study desk productivity stretching
Durasi: 3 menit
SFX: Soft bell

---

# Bab 4 — Merapikan Lingkungan Digital
Visual: Tampilan layar bersih, menonaktifkan notifikasi, memindahkan HP ke meja lain
Audio: BGM 3 (Reflektif / Tenang) — Soft piano ambient 80 BPM (BGM 12%)
VO: Lingkungan yang rapi membuat fokus datang tanpa perlu memaksakan disiplin. Matikan notifikasi non-darurat dan jauhkan ponsel dari jangkauan tangan saat blok fokus berlangsung.
Keyword: minimalist clean desk setup smartphone silent
Durasi: 3 menit
SFX: Subtle room tone

---

# Bab 5 — Evaluasi 5 Menit di Akhir Hari
Visual: Lampu meja hangat sore/malam, menutup laptop dengan tenang
Audio: BGM 3 (Penutup) — Warm acoustic guitar (fade out 0.5s)
VO: Sebelum menutup hari, luangkan lima menit mencatat apa yang sudah berhasil dan satu hal yang akan Anda mulai besok pagi. Dengan begitu, esok hari Anda bangun dengan arah yang jelas.
Keyword: evening warm desk lamp closing laptop peaceful
Durasi: 2 menit
SFX: Soft chime penutup`;

export const SAMPLE_STORYTELLING = `# Pembuka — Awal Cerita
Visual: Suasana pagi berkabut atau jalanan tenang saat matahari terbit
Audio: BGM 1 — Soft piano solo 70 BPM (BGM 12%)
VO: Ada satu kebiasaan kecil yang dulu sering saya remehkan, sampai akhirnya mengubah cara saya menjalani hari-hari yang padat.
Keyword: peaceful sunrise morning street cinematic
Durasi: 15 detik
SFX: Soft room tone

---

# Konflik — Saat Semuanya Terasa Berantakan
Visual: Meja penuh catatan, orang menatap layar dengan lelah di malam hari
Audio: BGM 1 — Acoustic guitar pelan (BGM 12%)
VO: Dulu setiap kali punya ide video, saya langsung membuka banyak tab tanpa rencana. Akhirnya ide lupa besoknya, musik tidak cocok, dan proyek berhenti di tengah jalan.
Keyword: stressed creator desk night lamp thinking
Durasi: 20 detik
SFX: Subtle wind / ambiance

---

# Titik Balik — Menyederhanakan Alur
Visual: Tangan merapikan catatan menjadi 5 poin singkat dan tenang
Audio: BGM 2 — Warm uplifting acoustic guitar 80 BPM (BGM 12%)
VO: Semua berubah ketika saya mulai memecah ide menjadi langkah kecil yang berurutan: tulis inti cerita, siapkan suara, pilih musik yang pas, lalu kumpulkan klipnya satu per satu.
Keyword: organizing notes calm workspace sunlight
Durasi: 20 detik
SFX: Soft page turn

---

# Pelajaran & Penutup
Visual: Tersenyum melihat hasil karya selesai di layar + teks ajakan simpan
Audio: BGM 2 — Fade out lembut 0.5s
VO: Konsistensi jarang datang dari alat yang rumit, melainkan dari alur kerja yang sederhana dan nyaman untuk Anda ulangi besok. Mulai dari satu langkah kecil hari ini!
Keyword: happy creator smiling laptop warm light
Durasi: 15 detik
SFX: Soft chime`;
