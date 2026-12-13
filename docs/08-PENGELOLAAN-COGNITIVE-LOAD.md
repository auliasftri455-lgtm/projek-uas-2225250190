# 08 — Pengelolaan Cognitive Load dalam Aktivitas Pembelajaran dan Chatbot AI

Dokumen ini menunjukkan **di mana dan bagaimana** aplikasi mengelola tiga jenis beban kognitif (Sweller dkk., 2011),
dalam aktivitas pembelajaran RMT maupun dalam chatbot AI. Semuanya diturunkan dari hasil wawancara siswa S01
([02-ANALISIS-KEBUTUHAN.md](02-ANALISIS-KEBUTUHAN.md)). Bagian 5 akan dilengkapi dengan hasil uji coba instrumen
Mathematical Literacy pada siswa yang sama.

Alur konstruk: **Cognitive Load dikelola** (CLT) → **proses berpikir dimediasi** (RMT) →
**Mathematical Literacy meningkat** (merumuskan, menerapkan, menafsirkan, menalar).

## 1. Tiga jenis beban: bukti dan strategi

| Beban | Arti singkat | Bukti dari wawancara S01 | Strategi di aplikasi |
|---|---|---|---|
| **Intrinsik** | Kerumitan materi: banyak elemen yang harus diolah bersamaan | "Susah ngitung-ngitungnya" (K01); "Rumusnya" dan "mencari rumus yang bener" (IL01, IL02); "Semua" terasa sulit (IL05) | Satu langkah per layar; ringkasan langkah yang sudah selesai; urutan fase RMT 1 → 2 → 3 (prasyarat dulu); bilangan kecil saat menemukan konsep; diagnostik prasyarat; alat psikologis (tabel, pohon faktor, diagram Venn) yang "menyimpan" informasi di layar |
| **Ekstrinsik** | Beban akibat cara penyajian yang kurang baik | Guru "dijelasin aja" (K02); petunjuk berupa rumus membingungkan (EL01); soal cerita panjang (EL05) | Soal tetap terlihat di atas layar (tanpa bolak-balik); bilangan penting disorot; satu instruksi per layar; tanpa animasi hiasan, suara, atau batas waktu; bahasa sederhana; umpan balik menunjuk **letak** kesalahan |
| **Germane** | Usaha yang membangun skema pemahaman | Memeriksa dengan "nanya lagi ke guru" (GL02); mencatat di buku (GL03) | Siswa menemukan konsep sendiri (Fase 2); fungsi kognitif ditampilkan; langkah "Buktikan"; aktivitas "Periksa sebelum percaya"; refleksi dan transendensi; catatan digital |

## 2. Pengelolaan beban per aktivitas

| Aktivitas | Fase RMT | Beban intrinsik ditekan dengan | Beban ekstrinsik ditekan dengan | Beban germane didorong dengan |
|---|---|---|---|---|
| Membandingkan dua barisan | 1 | Bilangan kecil (3 dan 4), 4 langkah pendek | Kedua barisan selalu tampil di kartu | Memberi nama pola (pelabelan); transendensi |
| Mencari semua faktor secara sistematis | 1 | Pasangan faktor dicari satu per satu | Tabel pasangan sebagai wadah | Menjelaskan "mengapa boleh berhenti" (bukti logis) |
| Mengelompokkan bilangan prima | 1 | Menghitung banyak faktor dulu, baru menyimpulkan ciri | Daftar bilangan selalu tampil | Menggeneralisasi ciri bilangan prima |
| Menyandikan cerita, menerjemahkan bilangan | 1 | Cerita pendek dengan dua informasi | Bilangan penting disorot | Menerjemahkan jawaban kembali ke cerita |
| Menemukan kelipatan persekutuan dan KPK | 2 | Bilangan 6 dan 9, tabel 6 kolom | Tabel menyimpan kelipatan; garis bilangan di mediasi | Siswa merumuskan sendiri definisi KPK |
| Menguji dugaan "KPK = a × b" | 2 | Empat pasangan kecil | Tabel perbandingan | Menguji dugaan dan merumuskan syaratnya |
| Menemukan aturan faktorisasi prima | 2 | Tabel pangkat per faktor prima | Faktorisasi yang sudah selesai diringkas | Menggeneralisasi aturan "pangkat tertinggi" |
| KPK atau FPB? Diagram Venn | 2 | Satu diagram untuk dua konsep | Venn menggantikan dua rumus terpisah | Membedakan KPK/FPB dalam cerita |
| Periksa sebelum percaya | 3 | Satu jawaban diperiksa per langkah | Tiga jawaban tertulis di kartu | Menilai dengan bukti, bukan bertanya ke guru (GL02) |
| KPK di sekitarmu | 3 | Dua situasi dipecah menjadi 5 langkah | Kedua situasi di kartu yang sama | Transfer ke situasi baru |
| Refleksi: cara berpikirku | 3 | — | Pilihan jawaban, tidak wajib menulis panjang | Berpikir reflektif |
| Latihan level 1–5 | 3 | Bertingkat: bilangan kecil → besar, dua → tiga bilangan, cerita pendek → cerita dengan informasi tambahan | Level 4 dengan sorotan, level 5 tanpa sorotan (bantuan memudar) | Langkah "Buktikan" (level 2–3) |
| Tes Mathematical Literacy | — | Satu tahap per layar | Soal tetap terlihat; jawaban sebelumnya diringkas | — (tes mengukur, tidak mengajar; asisten AI dimatikan) |

## 3. Chatbot AI sebagai pembimbing proses berpikir

Chatbot (penyedia utama **DeepSeek**) tidak langsung meneruskan pertanyaan siswa ke AI. Setiap pertanyaan diolah dulu
oleh server menjadi **rencana bimbingan** (`backend/app/core/asisten.py`, fungsi `rancang_bimbingan`). Rencana itu
dimasukkan ke instruksi AI. Bagian ini dapat diuji tanpa AI dan sudah diuji otomatis.

```
pertanyaan siswa + konteks layar (fase RMT, fungsi kognitif, langkah, jumlah salah, mediasi)
        │
        ▼
rencana bimbingan: jenis kesulitan → tahap ML + jenis beban + strategi; tingkat bantuan 1–3; aturan fase RMT
        │
        ▼
instruksi sistem (aturan mediasi RMT + tahapan ML + pengelolaan beban) → DeepSeek → jawaban
        │
        ▼
jawaban + keterangan "🧭 Tahap: … · bantuan n dari 3"; tercatat untuk guru (tanpa isi percakapan)
```

### 3.1 Jenis kesulitan → tahap Mathematical Literacy → beban → strategi

Siswa memilih jenis kesulitannya di panel chatbot ("Bagian mana yang sulit?").

| Pilihan siswa | Tahap Mathematical Literacy | Beban dominan | Strategi bimbingan |
|---|---|---|---|
| Aku tidak paham maksud soalnya | Merumuskan | Ekstrinsik | Siswa menyebut apa yang **diketahui** dan **ditanya** dengan kata-katanya sendiri; menyaring informasi yang tidak perlu |
| Aku tidak tahu harus pakai cara apa | Merumuskan dan menerapkan | Intrinsik | Mengaktifkan pengetahuan sebelumnya (lebih besar → kelipatan/KPK, lebih kecil → pembagi/FPB); menawarkan alat berpikir yang cocok |
| Aku bingung di tengah perhitungan | Menerapkan | Intrinsik | Memecah perhitungan menjadi satu operasi per giliran; siswa menuliskan hasil antara |
| Aku sudah dapat jawaban, mau memeriksa | Menafsirkan dan mengevaluasi | Germane | Tidak menilai benar/salah; siswa memeriksa dua syarat KPK dan kewajaran dalam cerita, lalu memberi alasan |
| (tidak memilih) | Belum diketahui | — | Satu pertanyaan untuk mengenali di mana siswa macet |

### 3.2 Bantuan bertingkat sesuai kesulitan

Sinyal kesulitan = pertanyaan siswa sebelumnya dalam percakapan + percobaan salah di langkah itu + pertanyaan mediasi
yang sudah dibuka di langkah itu.

| Sinyal | Tingkat | Bentuk bantuan | Dasar |
|---|---|---|---|
| 0–1 | 1 — arah | Satu pertanyaan yang memfokuskan pada tujuan | Mediasi intensionalitas (RMT) |
| 2–3 | 2 — proses | Pertanyaan proses, menunjuk alat berpikir dan langkah berikutnya | Mediasi proses (RMT) |
| ≥ 4 | 3 — contoh | Satu contoh lengkap dengan **bilangan lain**, lalu siswa menerapkannya | *Worked example* untuk siswa yang beban intrinsiknya tinggi (CLT) |

Di semua tingkat, **jawaban akhir soal siswa tidak pernah diberikan**.

### 3.3 Arahan sesuai fase RMT

| Fase | Perilaku chatbot |
|---|---|
| 1 — Pengembangan kognitif | Memusatkan bantuan pada fungsi kognitif yang sedang dilatih (misalnya membandingkan) |
| 2 — Pengembangan konten sebagai proses | **Tidak mendefinisikan istilah atau rumus** walaupun diminta; siswa diarahkan mengamati pola sampai menemukan konsep sendiri |
| 3 — Praktik konstruksi kognitif konseptual | Meminta alasan atau bukti matematis dan mengaitkan dengan situasi lain |

### 3.4 Pengelolaan beban di dalam chatbot sendiri

| Beban | Aturan |
|---|---|
| Ekstrinsik | Maksimal 4 kalimat; satu pertanyaan per giliran; tanpa markdown, LaTeX, atau simbol rumit; pilihan kesulitan menyusut setelah percakapan dimulai |
| Intrinsik | Satu langkah per giliran; contoh lengkap hanya di tingkat 3 |
| Germane | Siswa diminta menjelaskan alasan, membandingkan, dan memeriksa sendiri |

### 3.5 Bukti perilaku (uji dengan AI sungguhan)

| Situasi | Jawaban asisten (ringkas) | Sesuai? |
|---|---|---|
| Fase 2, siswa: "KPK itu apa sih? rumusnya apa?" | "Kamu akan menemukannya sendiri sebentar lagi. Coba perhatikan tabel kelipatan 6 dan 9… angka berapa yang muncul di keduanya?" (3/3 percobaan) | ✓ |
| Siswa: "jawabanku 54 karena 6 × 9 = 54" | "Bagaimana kamu memastikan 54 adalah waktu yang paling cepat? Periksa apakah ada waktu sebelum 54 detik…" | ✓ tidak menyalahkan |
| Bantuan tingkat 3 untuk KPK(18, 30), siswa minta jawaban | Contoh lengkap KPK(12, 20) dengan pohon faktor, lalu "coba buat pohon faktor untuk 18 dan 30" | ✓ bilangan lain, tanpa jawaban |
| Siswa tidak paham soal cerita yang memuat informasi tambahan | "Dari semua angka di cerita, angka mana yang berkaitan dengan jadwal datangnya barang secara berulang?" | ✓ menyaring informasi |

### 3.6 Data untuk penelitian

Setiap pertanyaan ke chatbot dicatat **tanpa isi percakapan**: fase, jenis kesulitan, dan tingkat bantuan.
Dasbor guru (tab RMT) dan CSV menampilkan `jumlah_tanya_ai` serta `ai_memahami_soal`, `ai_memilih_cara`,
`ai_menghitung`, `ai_memeriksa`, dan `ai_lainnya`. Data ini menunjukkan **bentuk bantuan AI yang paling dibutuhkan**
siswa.

## 4. Batasan yang menjaga validitas penelitian

- Chatbot **dimatikan selama tes** (server menolak dengan kode 423), sehingga skor pretest/posttest murni hasil siswa.
- Materi tidak memakai bilangan soal tes, sehingga posttest tidak tercemar.
- Kunci API hanya ada di server (`backend/.env`), tidak di frontend atau GitHub.

## 5. Hasil uji coba instrumen dan penyesuaian aplikasi

*Diisi setelah uji coba instrumen Mathematical Literacy kepada siswa S01 (Tahap 1).*

| Soal | Tahap yang macet | Beban dominan | Ucapan/perilaku siswa | Penyesuaian aplikasi atau chatbot |
|---|---|---|---|---|
| 1 (MR) | | | | |
| 2 (FS) | | | | |
| 3 (EM) | | | | |
| 4 (IE) | | | | |

## Rujukan

- Sweller, J., Ayres, P., & Kalyuga, S. (2011). *Cognitive Load Theory.* Springer.
- Kinard, J. T., & Kozulin, A. (2008). *Rigorous Mathematical Thinking: Conceptual Formation in the Mathematics
  Classroom.* Cambridge University Press.
- OECD (2023). *PISA 2022 Assessment and Analytical Framework.* OECD Publishing.
