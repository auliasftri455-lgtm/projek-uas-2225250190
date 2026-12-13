# KPK Langkah demi Langkah

Aplikasi web pembelajaran **Kelipatan Persekutuan Terkecil (KPK)** untuk siswa SMP dengan pendekatan
**Rigorous Mathematical Thinking (RMT)**. Aplikasi ini dapat dibuka dari
browser smartphone maupun komputer. Tujuannya adalah **mengurangi beban kognitif** siswa agar kemampuan
**mathematical literacy** (penalaran, merumuskan, menggunakan prosedur, menafsirkan hasil) berkembang.

Dikembangkan oleh Aulia Safitri (S1 Pendidikan Matematika) berdasarkan analisis kebutuhan melalui wawancara siswa.

## Fitur Utama

- **Pendekatan RMT tiga fase:** (1) asah cara berpikir, (2) temukan konsep KPK sendiri, (3) latih dan terapkan.
- **Mediasi "🤔 Bantu aku berpikir":** tiga pertanyaan bertahap yang menuntun, tidak memberi jawaban.
- **Alat psikologis:** tabel kelipatan, garis bilangan, pohon faktor, tabel pangkat, dan diagram Venn faktor prima.
- **Fungsi kognitif RMT** ditampilkan di setiap langkah, dengan refleksi dan transendensi di akhir aktivitas.
- **Chatbot AI (DeepSeek) sebagai pembimbing proses berpikir:** membimbing tahapan Mathematical Literacy,
  mengelola beban kognitif sesuai jenis kesulitan siswa, memberi bantuan bertingkat tanpa jawaban akhir, mengikuti
  fase RMT, dan **tidak tersedia selama tes**.

- **Langkah demi langkah:** satu langkah per layar, dengan ringkasan langkah yang sudah selesai.
- **Diagnostik prasyarat:** kelipatan, faktor, dan bilangan prima.
- **Visual konkret:** garis waktu kelipatan, pohon faktor, dan tabel pembagian.
- **Cek jawaban mandiri:** umpan balik singkat beserta alasannya.
- **Catatan digital:** ringkasan cara KPK yang dapat dibuka saat latihan.
- **Latihan bertingkat:** level 1–5 dengan petunjuk bertahap.
- **Tes mathematical literacy:** 4 soal, skor per tahap dan per indikator (maks 24), dengan ekspor CSV untuk guru
  dan peneliti.

## Teknologi

- **Python 3.11+** — FastAPI, SQLAlchemy (SQLite), pytest: API dan mesin penilaian.
- **JavaScript** (ES Modules, tanpa framework) — antarmuka, visual SVG, dan PWA offline.

## Dokumen Perencanaan

| No | Dokumen | Isi |
|---|---|---|
| 01 | [Soal Latihan & Kisi-kisi](docs/01-SOAL-LATIHAN.md) | 4 soal mathematical literacy KPK, kisi-kisi per tahap, pedoman skor |
| 02 | [Analisis Kebutuhan](docs/02-ANALISIS-KEBUTUHAN.md) | Temuan wawancara → fitur, persona, kebutuhan fungsional |
| 03 | [Desain UI/UX](docs/03-DESAIN.md) | Prinsip cognitive load, wireframe, warna, komponen |
| 04 | [Arsitektur](docs/04-ARSITEKTUR.md) | Pembagian Python/JS, struktur folder, model data, API |
| 05 | [Roadmap](docs/05-ROADMAP.md) | Fase pengerjaan dan kriteria selesai |
| 06 | [Pendekatan RMT](docs/06-PENDEKATAN-RMT.md) | Tiga fase, fungsi kognitif, mediasi, alat psikologis, paduan RMT–CLT |
| 07 | [Memasang di PythonAnywhere](docs/07-DEPLOY-PYTHONANYWHERE.md) | Panduan langkah demi langkah agar siswa bisa mengakses dari mana saja |
| 08 | [Pengelolaan Cognitive Load](docs/08-PENGELOLAAN-COGNITIVE-LOAD.md) | Beban intrinsik/ekstrinsik/germane per aktivitas dan perilaku chatbot AI |
| — | [CLAUDE.md](CLAUDE.md) | Aturan untuk asisten AI saat menulis kode |

## Menjalankan

Butuh **Python 3.11+**. Node 20+ hanya diperlukan untuk menjalankan uji JavaScript.

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate           # Windows  (Linux/Mac: source .venv/bin/activate)
pip install -e ".[dev]"
uvicorn app.main:app --reload    # buka http://localhost:8000
```

### Mengaktifkan asisten belajar AI (opsional)

1. Salin `backend/.env.example` menjadi `backend/.env`.
2. Isi `DEEPSEEK_API_KEY=` dengan kunci DeepSeek API Anda (dari platform.deepseek.com).
   `GEMINI_API_KEY` opsional, sebagai cadangan.
3. Jalankan ulang server. Tanpa kunci, aplikasi tetap berjalan, tetapi tombol asisten tidak tampil.

> **Jangan pernah meng-commit `backend/.env`.** Berkas itu sudah ada di `.gitignore`. Saat deploy, isi
> `DEEPSEEK_API_KEY` lewat pengaturan *environment variables* di layanan hosting, atau buat `backend/.env` langsung di server.

Langkah pertama di aplikasi:
1. Buka tab **Guru** → "Belum punya akun? Daftar" → buat akun (nama pengguna + PIN).
2. Buat kelas. Aplikasi memberi **kode kelas** 6 huruf.
3. Siswa membuka aplikasi, memilih tab **Siswa**, lalu memasukkan kode kelas dan nama panggilan.

Mencoba di HP (satu Wi-Fi dengan laptop): `uvicorn app.main:app --host 0.0.0.0`, lalu buka
`http://<IP-laptop>:8000` di browser HP. Catatan: fitur offline/PWA di HP baru aktif lewat **HTTPS**
(misalnya setelah deploy ke Render/Railway/PythonAnywhere); lewat `http://IP` aplikasi tetap berjalan normal.

Saat deploy ke HTTPS, set variabel lingkungan `KPK_COOKIE_SECURE=1`. Lokasi basis data dapat diatur dengan
`KPK_DATABASE_URL` (bawaan: `backend/data.db`).

## Uji

```bash
cd backend && pytest                 # 93 uji: logika KPK, mesin penilaian, API, data RMT, asisten AI
cd frontend && node --test tests/    # 64 uji: logika KPK, pemeriksa, antrean offline, isi aktivitas RMT
cd backend && ruff check .
```

## Status

Fase 1–6 dan Fase 8 (RMT) selesai (lihat [Roadmap](docs/05-ROADMAP.md)). Berikutnya: validasi instrumen dan isi
aktivitas RMT oleh dosen/guru, uji di HP Android sungguhan, uji coba dengan siswa, lalu deploy.
