# 06 — Pendekatan Rigorous Mathematical Thinking (RMT)

Dokumen ini menjelaskan bagaimana pendekatan **RMT** diterapkan dalam aplikasi, dan bagaimana RMT dipadukan dengan
**Cognitive Load Theory (CLT)** yang menjadi dasar desain antarmuka (lihat [03-DESAIN.md](03-DESAIN.md)).

> **Catatan istilah.** Daftar fase dan fungsi kognitif di bawah diadaptasi dari Kinard & Kozulin (2008). Terjemahan
> istilah dalam literatur berbahasa Indonesia bervariasi. Cocokkan istilahnya dengan rujukan yang dipakai dosen
> pembimbing sebelum menuliskannya di laporan atau skripsi.

## 1. Landasan Singkat

RMT dikembangkan oleh Kinard dan Kozulin (2008) dengan memadukan dua gagasan:

1. **Alat psikologis (psychological tools)** dari teori sosiokultural Vygotsky. Simbol, tabel, garis bilangan, dan
   diagram adalah alat yang membantu siswa mengatur pikirannya, bukan sekadar gambar.
2. **Pengalaman belajar termediasi (Mediated Learning Experience, MLE)** dari Feuerstein. Mediator (guru, atau di sini
   aplikasi) tidak memberi jawaban. Mediator mengarahkan perhatian, mengajukan pertanyaan, dan menghubungkan
   pengalaman dengan makna yang lebih luas.

Tujuan RMT adalah membentuk **konsep matematis ilmiah** melalui pengembangan **fungsi kognitif**, bukan menghafal
prosedur. Ini sejalan dengan temuan wawancara S01: siswa berfokus pada "mencari rumus yang bener" (IL02), padahal
konsepnya belum terbentuk.

## 2. Tiga Fase RMT di Aplikasi

| Fase | Nama | Di aplikasi | Aktivitas |
|---|---|---|---|
| 1 | Pengembangan kognitif | **Asah cara berpikir.** Melatih fungsi kognitif umum dengan materi prasyarat (barisan, faktor, prima, cerita) sebelum masuk ke KPK. | `f1-pola` Membandingkan dua barisan · `f1-faktor` Mencari semua faktor secara sistematis · `f1-prima` Mengelompokkan bilangan prima · `f1-sandi` Menyandikan cerita, menerjemahkan bilangan |
| 2 | Pengembangan konten sebagai proses | **Temukan konsep KPK.** Siswa *membangun* konsep KPK lewat proses berpikir, dengan alat psikologis. Istilah diberikan *setelah* siswa mengalaminya. | `f2-temukan` Menemukan kelipatan persekutuan & KPK · `f2-dugaan` Menguji dugaan "KPK = a × b" · `f2-aturan` Menemukan aturan faktorisasi prima · `f2-venn` KPK atau FPB? Diagram Venn |
| 3 | Praktik konstruksi kognitif konseptual | **Latih & terapkan.** Konsep dipakai pada soal bertingkat dan situasi baru, disertai bukti dan refleksi. | `f3-periksa` Periksa sebelum percaya · `f3-transfer` KPK di sekitarmu · `f3-refleksi` Refleksi cara berpikir · Latihan level 1–5 |

Diagnostik prasyarat menyarankan titik mulai: siswa dengan prasyarat lemah mulai dari Fase 1, sedangkan siswa dengan
prasyarat kuat dapat langsung ke Fase 2.

## 3. Fungsi Kognitif yang Dilatih

Setiap langkah aktivitas diberi label fungsi kognitif (chip 🧠 di layar) agar siswa menyadari *cara berpikir* yang
sedang dipakai. Halaman **Progres** menunjukkan fungsi mana yang sudah berhasil dilatih.

| Level | Fungsi kognitif | Contoh di aplikasi |
|---|---|---|
| 1 — Fungsi kognitif umum (berpikir kualitatif) | Pelabelan | Memberi nama "kelipatan 3", "kelipatan persekutuan", "bilangan prima" |
| | Visualisasi | Membaca diagram Venn faktor prima |
| | Membandingkan | Mencari yang sama dan berbeda dari dua barisan, dua jadwal, dua faktorisasi |
| | Pencarian sistematis | Pasangan faktor 1 × 24, 2 × 12, …; mengisi tabel kelipatan berurutan |
| | Memakai lebih dari satu sumber informasi | Menggabungkan dua jadwal; menyaring informasi pada soal cerita |
| | Menyandikan & menerjemahkan (encoding–decoding) | Cerita bus → daftar 15, 30, 45; menit ke-60 → pukul 07.00 |
| 2 — Berpikir kuantitatif dengan ketelitian | Menganalisis–mengintegrasikan | Mengurai bilangan menjadi faktor prima lalu menyatukannya menjadi KPK |
| | Menggeneralisasi | Dari beberapa contoh menemukan aturan "pangkat tertinggi" |
| | Ketelitian | Setiap kotak tabel kelipatan diperiksa; umpan balik menunjuk letak kesalahan |
| 3 — Berpikir relasional-abstrak (logis) | Mengaktifkan pengetahuan sebelumnya | Memakai cara dari aktivitas sebelumnya pada situasi baru |
| | Mendefinisikan masalah | Menentukan apakah cerita mencari KPK atau FPB |
| | Berpikir hipotetis-inferensial | Menguji dugaan "KPK selalu a × b" dengan beberapa contoh |
| | Memberikan bukti logis | Menunjukkan mengapa 45 pasti KPK(9, 15) |
| | Mengartikulasikan bukti | Langkah "Buktikan" pada latihan level 2–3; merumuskan definisi KPK |
| | Berpikir reflektif | Refleksi akhir aktivitas, akhir level latihan, dan aktivitas `f3-refleksi` |

Katalog lengkap ada di `frontend/js/rmt/fungsi.js`.

## 4. Mediasi (Kriteria MLE Feuerstein)

| Kriteria MLE | Wujud di aplikasi |
|---|---|
| **Intensionalitas & resiprositas** | Setiap aktivitas dibuka dengan 🎯 *Tujuan*. Siswa harus merespons (mengisi, memilih) sebelum maju. |
| **Makna** | 💡 *Mengapa penting?* di pengantar setiap aktivitas. |
| **Transendensi** | 🌉 *Di mana lagi cara berpikir ini berguna?* di akhir setiap aktivitas, serta aktivitas `f3-transfer` dengan situasi baru (obat, ubin). |
| **Perasaan kompeten** | Umpan balik pada proses: "Kamu menemukannya sendiri!", "Semua langkah kamu selesaikan tanpa bantuan." |
| **Regulasi perilaku** | Aktivitas `f3-periksa` ("Periksa sebelum percaya") melatih menahan diri untuk tidak langsung menerima jawaban. Ini juga menjawab temuan GL02 (memeriksa jawaban dengan bertanya ke guru). |

**Tombol "🤔 Bantu aku berpikir"** menggantikan "Petunjuk". Setiap langkah punya tiga pertanyaan mediasi bertahap:

1. **Fokus pada tujuan**, misalnya "Bilangan mana yang muncul di KEDUA daftar?"
2. **Fokus pada proses**, misalnya "Dari bilangan-bilangan yang sama itu, mana yang paling kecil?"
3. **Model atau alat psikologis**: contoh sejenis, garis bilangan, pohon faktor, atau diagram Venn.

Mediasi **bertanya, tidak memberi jawaban**. Umpan balik salah tetap menunjuk *letak* kesalahan.

**Asisten belajar AI (🤖 Tanya asisten, DeepSeek)** memperluas mediasi ini untuk pertanyaan bebas siswa. Server
menyusun rencana bimbingan sesuai fase RMT, jenis kesulitan, dan tingkat bantuan (lihat
[08-PENGELOLAAN-COGNITIVE-LOAD.md](08-PENGELOLAAN-COGNITIVE-LOAD.md)); pada Fase 2 chatbot tidak mendefinisikan istilah
agar siswa menemukannya sendiri. Instruksi sistemnya
(`backend/app/core/asisten.py`) menerapkan kriteria MLE yang sama: satu pertanyaan penuntun per giliran, tidak
memberi jawaban akhir, mengajak siswa memeriksa jawabannya sendiri, contoh memakai bilangan lain, dan semangat
singkat bila siswa putus asa. Asisten **tidak tersedia selama tes**, sehingga skor tes tetap mengukur kemampuan
siswa sendiri. Pemakaiannya dicatat (kolom `jumlah_tanya_ai` di CSV) agar dapat dianalisis sebagai bagian
perlakuan.

## 5. Alat Psikologis

| Alat | Komponen | Dipakai untuk |
|---|---|---|
| Tabel kelipatan | `isianTabelKelipatan` | Mencari kelipatan secara sistematis dan membandingkan baris |
| Garis bilangan / garis waktu | `garisWaktu` | Memvisualisasikan kejadian berulang dan titik temu pertama |
| Pohon faktor | `pohonFaktor` | Mengurai bilangan menjadi faktor prima |
| Tabel pangkat faktor prima | `tabelPangkat` | Menemukan aturan "pangkat tertinggi" |
| Diagram Venn faktor prima | `diagramVenn` | Membedakan KPK (semua faktor) dan FPB (bagian tengah) |
| Tabel pasangan faktor | `lAngkaGanda` | Mencari semua faktor tanpa ada yang terlewat |

## 6. Memadukan RMT dan Cognitive Load Theory

Ada ketegangan yang perlu diakui. CLT menganjurkan *worked example* untuk pemula, karena penemuan bebas membebani
memori kerja. RMT menekankan konsep yang *dibangun* siswa. Aplikasi menempuh jalan tengah: **penemuan
terbimbing yang termediasi dan tersegmentasi**.

| Prinsip CLT | Bagaimana tetap dijaga dalam aktivitas RMT |
|---|---|
| Segmentasi | Penemuan dipecah menjadi langkah kecil, satu langkah per layar |
| Mengurangi beban ekstrinsik | Situasi selalu terlihat (kartu yang dapat dilipat). Langkah yang selesai diringkas. Tanpa animasi hiasan. |
| Worked example → fading | Mediasi tingkat 3 menyediakan contoh. Bila siswa butuh, contoh hadir. Bila tidak, siswa menemukan sendiri. |
| Beban intrinsik bertahap | Fase 1 (prasyarat) → Fase 2 (konsep, bilangan kecil) → Fase 3 (latihan bertingkat, bilangan lebih besar) |
| Alat psikologis sebagai pengurang beban | Tabel dan diagram menyimpan informasi di layar sehingga tidak perlu diingat |

## 7. Keterkaitan dengan Instrumen Mathematical Literacy

Instrumen tes (4 soal, [01-SOAL-LATIHAN.md](01-SOAL-LATIHAN.md)) **tidak diubah**. RMT adalah *perlakuan*
(pendekatan pembelajaran), sedangkan tes mengukur *hasil*. Pemetaan tahap tes ke fungsi kognitif RMT ada di
01-SOAL-LATIHAN bagian "Keterkaitan dengan fungsi kognitif RMT".

Untuk mencegah kontaminasi posttest, aktivitas dan latihan **tidak memakai pasangan bilangan soal tes**
(8 & 12; 4, 6, 10; 18 & 24; 6 & 8). Aturan ini diperiksa uji otomatis `frontend/tests/rmt.test.js`.

## 8. Data untuk Penelitian

| Data | Sumber | Tempat |
|---|---|---|
| Aktivitas RMT selesai per fase | log `rmt` | Dasbor guru (tab RMT), CSV `aktivitas_fase1..3` |
| Soal latihan selesai | log `latihan` | CSV `soal_latihan` |
| Jumlah pertanyaan mediasi yang dibuka | log `petunjuk` (nama lama, berarti mediasi) | CSV `jumlah_mediasi` (selama tes) |
| Jawaban refleksi & transendensi | log `refleksi` | Dasbor guru (tab Refleksi), sebagai data kualitatif |
| Beban kognitif yang dirasakan | log `beban` (skala Paas 1–9) | Basis data |
| Pertanyaan ke asisten AI | log `asisten` (fase, jenis kesulitan, tingkat bantuan; tanpa isi percakapan) | Dasbor guru (tab RMT), CSV `jumlah_tanya_ai`, `ai_*` |

Kolom kemajuan RMT di CSV dihitung **sampai saat tes itu dikumpulkan**, sehingga dosis perlakuan sebelum pretest
dan sebelum posttest dapat dibandingkan.

## 9. Rujukan

- Kinard, J. T., & Kozulin, A. (2008). *Rigorous Mathematical Thinking: Conceptual Formation in the Mathematics
  Classroom.* Cambridge University Press.
- Feuerstein, R., Feuerstein, R. S., & Falik, L. H. (2010). *Beyond Smarter: Mediated Learning and the Brain's
  Capacity for Change.* Teachers College Press.
- Kozulin, A. (1998). *Psychological Tools: A Sociocultural Approach to Education.* Harvard University Press.
- Sweller, J., Ayres, P., & Kalyuga, S. (2011). *Cognitive Load Theory.* Springer.
- OECD (2023). *PISA 2022 Assessment and Analytical Framework.* OECD Publishing.

*Periksa kembali detail edisi dan halaman rujukan di atas sebelum dikutip dalam laporan.*
