# 07 — Memasang Aplikasi di PythonAnywhere

Panduan ini memasang aplikasi di akun **gratis (Beginner)** PythonAnywhere. Hasilnya, siswa dapat membuka aplikasi
dari HP di mana saja lewat alamat `https://USERNAME.pythonanywhere.com`.

> Di seluruh panduan ini, ganti **`USERNAME`** dengan nama pengguna PythonAnywhere Anda.

## Mengapa dengan cara ini?

- PythonAnywhere menyebut dukungan FastAPI (ASGI) sebagai **beta/eksperimental**, dan belum pasti tersedia untuk
  akun gratis. Karena itu, aplikasi dijalankan sebagai **aplikasi web WSGI biasa** (tab *Web*), yang stabil dan
  tersedia untuk akun gratis. Adaptor `a2wsgi` (`backend/app/wsgi.py`) menjembatani FastAPI ke WSGI.
- Basis data SQLite (`backend/data.db`) **tersimpan permanen** di PythonAnywhere, sehingga skor tes tidak hilang
  saat server dimulai ulang.
- Akun gratis hanya boleh mengakses situs yang diizinkan, lewat proxy. `api.deepseek.com` (DeepSeek) dan
  `.googleapis.com` (Gemini) ada di
  daftar izin. Langkah 4 memastikannya langsung dari server Anda.

## 1. Daftar dan periksa versi Python

1. Daftar di https://www.pythonanywhere.com dan pilih paket **Beginner** (gratis).
   Nama pengguna akan menjadi alamat web: `USERNAME.pythonanywhere.com`.
2. Buka **Account → System image**. Pastikan image-nya **`innit`** (mendukung Python 3.11–3.13).
   Aplikasi ini membutuhkan **Python 3.11 atau lebih baru**.

## 2. Unduh proyek dan pasang dependensi

Buka **Consoles → Bash**, lalu jalankan satu per satu:

```bash
git clone https://github.com/auliasftri455-lgtm/projek-uas-2225250190.git
mkvirtualenv kpk --python=python3.11
cd ~/projek-uas-2225250190/backend
pip install -e ".[pythonanywhere]"
```

`mkvirtualenv` membuat lingkungan Python bernama `kpk` dan langsung mengaktifkannya. Pemasangan memakan beberapa
menit.

## 3. Simpan kunci API (rahasia)

Masih di folder `backend`, buat berkas `.env`:

```bash
nano .env
```

Ketik dua baris berikut (ganti `ISI_KUNCI_ANDA` dengan kunci DeepSeek), lalu simpan dengan **Ctrl+O, Enter, Ctrl+X**:

```
DEEPSEEK_API_KEY=ISI_KUNCI_ANDA
KPK_COOKIE_SECURE=1
```

- `KPK_COOKIE_SECURE=1` membuat cookie masuk hanya dikirim lewat HTTPS.
- Berkas `.env` hanya ada di server Anda dan **tidak pernah** masuk ke GitHub.

## 4. Pastikan asisten AI bisa menghubungi DeepSeek

```bash
python cek_asisten.py
```

Hasil yang diharapkan: `BERHASIL (deepseek). Contoh jawaban asisten: …`.

| Jika muncul | Artinya dan solusinya |
|---|---|
| `Kunci terpasang : TIDAK` | Berkas `.env` belum ada atau salah tulis. Ulangi langkah 3 |
| `GAGAL` dengan `Saldo layanan AI habis` | Saldo DeepSeek kosong. Isi saldo di platform.deepseek.com |
| `GAGAL` dan sebelumnya ada `HTTP 401` | Kunci DeepSeek salah. Periksa kembali isi `.env` |
| `GAGAL` tanpa kode HTTP (koneksi gagal) | Proxy tidak terpakai. Tambahkan baris `HTTPS_PROXY=http://proxy.server:3128` ke `.env`, lalu coba lagi |
| `Asisten sedang sibuk` | Layanan AI sedang penuh. Coba lagi beberapa menit kemudian |

Aplikasi tetap bisa dipasang walaupun langkah ini gagal. Hanya tombol asistennya yang tidak berfungsi.

## 5. Buat aplikasi web

1. Buka tab **Web → Add a new web app → Next**.
2. Pilih **Manual configuration** (bukan "Flask" atau "Django"), lalu pilih **Python 3.11**.
3. Di bagian **Virtualenv**, isi: `/home/USERNAME/.virtualenvs/kpk`
4. Di bagian **Code**, klik tautan **WSGI configuration file**
   (`/var/www/USERNAME_pythonanywhere_com_wsgi.py`). **Hapus semua isinya**, ganti dengan:

   ```python
   import sys

   PROYEK = "/home/USERNAME/projek-uas-2225250190/backend"
   if PROYEK not in sys.path:
       sys.path.insert(0, PROYEK)

   from app.wsgi import application  # noqa: E402,F401
   ```

   Klik **Save**.
5. Kembali ke tab **Web**. Di bagian **Security**, aktifkan **Force HTTPS**.
6. Klik tombol hijau **Reload USERNAME.pythonanywhere.com** di bagian atas.

## 6. Coba aplikasinya

1. Buka `https://USERNAME.pythonanywhere.com`.
2. Pilih tab **Guru → Belum punya akun? Daftar**. Buat akun guru dan kelas, lalu catat **kode kelas**-nya.
3. Dari HP, buka alamat yang sama. Pilih tab **Siswa**, lalu masukkan kode kelas dan nama panggilan.
4. Di beranda harus tampil kartu **🤖 Asisten belajar**. Coba ajukan satu pertanyaan.

Jika halaman menampilkan *Something went wrong*, buka tab **Web → Log files → Error log**. Baris paling bawah
biasanya menunjukkan penyebabnya (misalnya salah ketik `USERNAME` di berkas WSGI).

## 7. Memperbarui aplikasi setelah ada perubahan di GitHub

```bash
cd ~/projek-uas-2225250190
git pull
workon kpk
pip install -e "backend[pythonanywhere]"
```

Lalu klik **Reload** di tab **Web**. Basis data dan `.env` tidak tersentuh oleh `git pull`.

## 8. Hal penting untuk penelitian

- **Cadangkan data secara rutin**, terutama sebelum dan sesudah pretest dan posttest:
  - unduh CSV dari dasbor guru (tombol *Unduh CSV untuk penelitian*), dan
  - unduh berkas `backend/data.db` dari tab **Files**.
- **Akun gratis perlu diperpanjang berkala.** PythonAnywhere biasanya mengirim surel pengingat. Buka tab **Web**
  dan klik tombol perpanjangan (*Run until … from today*) agar aplikasi tidak dimatikan saat penelitian
  berlangsung.
- **Batas akun gratis:** satu aplikasi web, penyimpanan 512 MB, dan akses internet keluar hanya ke situs yang
  diizinkan. Ini cukup untuk satu atau dua kelas.
- **Keamanan kunci:** di Google Cloud Console, batasi kunci API agar hanya bisa dipakai untuk
  *Generative Language API*, dan pasang kuota atau anggaran.
