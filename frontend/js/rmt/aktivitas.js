// Aktivitas pembelajaran RMT (Rigorous Mathematical Thinking; Kinard & Kozulin, 2008).
// Tiga fase: (1) pengembangan kognitif, (2) pengembangan konten sebagai proses,
// (3) praktik konstruksi kognitif konseptual. Lihat docs/06-PENDEKATAN-RMT.md.
//
// PENTING: jangan memakai pasangan bilangan yang sama dengan soal tes (8 & 12; 4, 6, 10; 18 & 24; 6 & 8)
// agar hasil posttest tidak terkontaminasi oleh latihan yang identik.

import { diagramVenn, garisWaktu, tabelPangkat } from '../components/visual.js';
import { periksaFpb, periksaKpk } from '../pemeriksa.js';
import {
  lAngka, lAngkaGanda, lCentang, lFaktorisasi, lHimpunan, lPilihan, lRefleksiCentang, lRefleksiTeks, lTabelKelipatan,
  lWaktu,
} from './langkah.js';

export const FASE = {
  1: {
    nama: 'Pengembangan kognitif',
    ringkas: 'Asah cara berpikir',
    ajakan: 'Latih cara berpikir yang dibutuhkan untuk KPK: membandingkan, mencari secara sistematis, mengelompokkan, dan menerjemahkan cerita.',
  },
  2: {
    nama: 'Pengembangan konten sebagai proses',
    ringkas: 'Temukan konsep KPK',
    ajakan: 'Temukan sendiri apa itu KPK, uji dugaan, dan rumuskan aturannya dengan tabel, garis bilangan, dan diagram.',
  },
  3: {
    nama: 'Praktik konstruksi kognitif konseptual',
    ringkas: 'Latih & terapkan',
    ajakan: 'Pakai konsep KPK pada soal bertingkat dan situasi baru, periksa jawaban dengan bukti, lalu renungkan cara berpikirmu.',
  },
};

export const AKTIVITAS = [
  // =================================================================== FASE 1
  {
    id: 'f1-pola',
    fase: 1,
    judul: 'Membandingkan dua barisan',
    tujuan: 'Menemukan yang sama dan yang berbeda dari dua barisan bilangan, lalu memberinya nama yang tepat.',
    makna: 'KPK lahir dari membandingkan dua daftar bilangan. Kemampuan melihat persamaan dan perbedaan adalah kuncinya.',
    alat: 'Barisan bilangan',
    fungsi: ['membandingkan', 'pelabelan'],
    kartu: {
      judul: 'Perhatikan',
      teks: 'Barisan A: 3, 6, 9, 12, 15, 18. Barisan B: 4, 8, 12, 16, 20, 24.',
      sorotan: [{ teks: 'Barisan A', warna: 'a' }, { teks: 'Barisan B', warna: 'b' }],
    },
    langkah: () => [
      lAngkaGanda({
        instruksi: 'Berapa yang ditambahkan dari satu bilangan ke bilangan berikutnya?',
        medan: [
          { id: 'a', label: 'Barisan A bertambah', jawab: 3 },
          { id: 'b', label: 'Barisan B bertambah', jawab: 4 },
        ],
        fungsi: ['membandingkan', 'ketelitian'],
        mediasi: [
          'Lihat 3 lalu 6 pada barisan A. Berapa yang ditambahkan?',
          'Apakah tambahannya selalu sama? Cek juga 6 → 9 dan 9 → 12.',
          'Contoh: barisan 5, 10, 15, 20 selalu bertambah 5.',
        ],
      }),
      lPilihan({
        instruksi: 'Apa yang SAMA dari kedua barisan?',
        opsi: ['Keduanya bertambah dengan jumlah yang tetap', 'Keduanya dimulai dari bilangan yang sama', 'Keduanya hanya berisi bilangan ganjil', 'Keduanya bertambah 3'],
        kunci: 0,
        fungsi: ['membandingkan'],
        mediasi: [
          '"Sama" berarti sifat yang dimiliki KEDUA barisan. Sifat apa yang kamu temukan di langkah tadi?',
          'Apakah kedua barisan dimulai dari bilangan yang sama? Apakah 6 dan 8 ganjil?',
          'Bandingkan cara setiap barisan "melangkah". Apakah langkahnya teratur?',
        ],
      }),
      lPilihan({
        instruksi: 'Nama yang paling tepat untuk Barisan A adalah …',
        opsi: ['Kelipatan 3', 'Bilangan ganjil', 'Faktor dari 18', 'Bilangan prima'],
        kunci: 0,
        fungsi: ['pelabelan'],
        mediasi: [
          'Nama yang tepat harus cocok untuk SEMUA bilangan di barisan A.',
          'Setiap bilangan di barisan A adalah 3 × berapa?',
          'Apakah 6 bilangan ganjil? Apakah 9 bilangan prima? Coret nama yang tidak cocok.',
        ],
      }),
      lHimpunan({
        instruksi: 'Bilangan mana yang muncul di KEDUA barisan?',
        label: 'Bilangan yang sama',
        jawab: [12],
        fungsi: ['membandingkan', 'pencarian_sistematis'],
        mediasi: [
          'Ambil bilangan dari barisan A satu per satu. Apakah bilangan itu ada juga di barisan B?',
          'Mulai dari 3: ada di B? 6? 9? 12? Lanjutkan sampai 18.',
          'Bekerja berurutan membuatmu tidak melewatkan satu bilangan pun.',
        ],
      }),
    ],
    transendensi: {
      pertanyaan: 'Di mana lagi kamu perlu membandingkan dua hal dengan teliti?',
      opsi: ['Membandingkan harga di dua toko', 'Membandingkan dua jadwal', 'Membandingkan jawabanku dengan jawaban teman', 'Membandingkan dua resep'],
    },
  },
  {
    id: 'f1-faktor',
    fase: 1,
    judul: 'Mencari semua faktor secara sistematis',
    tujuan: 'Mencari semua faktor 24 dengan urutan tertentu, sehingga tidak ada yang terlewat.',
    makna: 'Saat terasa "semua bagian sulit", sering kali ada langkah yang terlewat. Bekerja berurutan membuat langkah tidak hilang.',
    alat: 'Tabel pasangan faktor',
    fungsi: ['pencarian_sistematis', 'ketelitian'],
    kartu: { judul: 'Tugas', teks: 'Carilah SEMUA faktor dari 24.', sorotan: [{ teks: '24', warna: 'a' }] },
    langkah: () => [
      lAngkaGanda({
        instruksi: 'Lengkapi pasangan perkalian yang hasilnya 24.',
        medan: [
          { id: 'p1', label: '1 × … = 24', jawab: 24 },
          { id: 'p2', label: '2 × … = 24', jawab: 12 },
          { id: 'p3', label: '3 × … = 24', jawab: 8 },
          { id: 'p4', label: '4 × … = 24', jawab: 6 },
        ],
        fungsi: ['pencarian_sistematis'],
        mediasi: [
          'Bilangan berapa yang jika dikali 1 hasilnya 24?',
          'Untuk setiap baris, hitung 24 dibagi bilangan di depannya.',
          'Contoh untuk 12: 1 × 12, 2 × 6, 3 × 4.',
        ],
      }),
      lPilihan({
        instruksi: 'Mengapa pencarian boleh berhenti setelah 4 × 6?',
        opsi: [
          'Karena pasangan berikutnya (6 × 4) sudah ditemukan, hanya urutannya terbalik',
          'Karena 5 adalah bilangan prima',
          'Karena 24 terlalu besar untuk dicari lagi',
          'Karena setiap bilangan selalu punya 4 pasang faktor',
        ],
        kunci: 0,
        fungsi: ['bukti_logis'],
        mediasi: [
          'Coba bilangan 5: apakah 24 habis dibagi 5?',
          'Coba bilangan 6: 6 × berapa = 24? Apakah pasangan itu sudah ada di langkah 1?',
          'Setelah melewati "tengah", pasangan akan berulang dengan urutan terbalik.',
        ],
      }),
      lHimpunan({
        instruksi: 'Tulis SEMUA faktor 24.',
        label: 'Faktor 24',
        jawab: [1, 2, 3, 4, 6, 8, 12, 24],
        nama: 'faktor',
        fungsi: ['pencarian_sistematis', 'ketelitian'],
        mediasi: [
          'Ambil KEDUA bilangan dari setiap pasangan di langkah 1.',
          'Ada 4 pasangan. Jadi ada berapa faktor?',
          'Urutkan dari kecil ke besar agar mudah diperiksa.',
        ],
      }),
    ],
    transendensi: {
      pertanyaan: 'Di mana lagi bekerja berurutan membantumu?',
      opsi: ['Mendaftar kelipatan', 'Memeriksa jawaban ujian', 'Mencari barang yang hilang', 'Menyusun jadwal'],
    },
  },
  {
    id: 'f1-prima',
    fase: 1,
    judul: 'Mengelompokkan bilangan prima',
    tujuan: 'Membandingkan banyak faktor beberapa bilangan, menemukan cirinya, lalu mengelompokkannya.',
    makna: 'Bilangan prima adalah "batu bata" faktorisasi. Tanpa mengenalinya, cara faktorisasi prima akan membingungkan.',
    alat: 'Tabel banyak faktor',
    fungsi: ['membandingkan', 'pelabelan', 'ketelitian'],
    kartu: { judul: 'Bilangan', teks: 'Bilangan: 2, 4, 5, 7, 9, 11, 12, 15.' },
    langkah: () => [
      lAngkaGanda({
        instruksi: 'Ada berapa banyak faktor setiap bilangan?',
        medan: [
          { id: 'n5', label: 'Banyak faktor 5', jawab: 2 },
          { id: 'n9', label: 'Banyak faktor 9', jawab: 3 },
          { id: 'n11', label: 'Banyak faktor 11', jawab: 2 },
          { id: 'n12', label: 'Banyak faktor 12', jawab: 6 },
        ],
        fungsi: ['pencarian_sistematis', 'ketelitian'],
        mediasi: [
          'Pakai cara pasangan dari aktivitas sebelumnya: 1 × …, 2 × …, 3 × …',
          'Faktor 9: 1 × 9 dan 3 × 3. Hitung bilangan yang BERBEDA saja.',
          'Faktor 12: 1, 2, 3, 4, 6, 12. Ada berapa?',
        ],
      }),
      lPilihan({
        instruksi: 'Apa ciri bilangan yang faktornya TEPAT 2?',
        opsi: ['Faktornya hanya 1 dan bilangan itu sendiri', 'Selalu bilangan ganjil', 'Selalu lebih kecil dari 10', 'Selalu habis dibagi 2'],
        kunci: 0,
        fungsi: ['membandingkan', 'generalisasi'],
        mediasi: [
          'Lihat 5 dan 11. Apa saja faktornya?',
          'Apakah 2 ganjil? Apakah 11 lebih kecil dari 10? Ciri yang benar harus berlaku untuk semuanya.',
          'Faktor 5: 1 dan 5. Faktor 11: 1 dan 11. Apa polanya?',
        ],
      }),
      lPilihan({
        instruksi: 'Bilangan dengan ciri itu disebut …',
        opsi: ['bilangan prima', 'bilangan genap', 'bilangan komposit', 'kelipatan'],
        kunci: 0,
        fungsi: ['pelabelan'],
        mediasi: [
          'Ingat lagi nama bilangan yang hanya bisa dibagi 1 dan dirinya sendiri.',
          'Bilangan dengan faktor lebih dari 2 disebut komposit. Lawannya?',
          'Contoh bilangan ini: 2, 3, 5, 7, 11, 13.',
        ],
      }),
      lCentang({
        instruksi: 'Centang SEMUA bilangan prima.',
        opsi: ['2', '4', '5', '7', '9', '11', '12', '15'],
        kunci: [0, 2, 3, 5],
        fungsi: ['ketelitian', 'membandingkan'],
        mediasi: [
          'Untuk setiap bilangan, cari faktor selain 1 dan dirinya sendiri.',
          'Apakah 9 punya faktor 3? Apakah 15 punya faktor 3 atau 5?',
          'Ingat: 2 adalah satu-satunya bilangan prima yang genap.',
        ],
      }),
    ],
    transendensi: {
      pertanyaan: 'Bilangan prima akan kamu pakai untuk …',
      opsi: ['Faktorisasi prima', 'Mencari KPK', 'Mencari FPB', 'Belum tahu, akan kucari tahu'],
    },
  },
  {
    id: 'f1-sandi',
    fase: 1,
    judul: 'Menyandikan cerita, menerjemahkan bilangan',
    tujuan: 'Mengubah cerita menjadi daftar bilangan (menyandikan), lalu mengubah bilangan kembali menjadi arti dalam cerita (menerjemahkan).',
    makna: 'Soal cerita KPK selalu meminta dua hal ini: mengubah cerita ke matematika, lalu mengartikan jawabannya kembali.',
    alat: 'Tabel jadwal',
    fungsi: ['penyandian', 'banyak_sumber'],
    kartu: {
      judul: 'Cerita',
      teks: 'Bus Merah berangkat dari terminal setiap 15 menit. Bus Biru berangkat setiap 20 menit. Keduanya berangkat bersamaan pukul 06.00.',
      sorotan: [{ teks: '15 menit', warna: 'a' }, { teks: '20 menit', warna: 'b' }, { teks: 'pukul 06.00', warna: 'c' }],
    },
    langkah: () => [
      lPilihan({
        instruksi: 'Daftar mana yang mewakili jadwal Bus Merah (menit setelah 06.00)?',
        opsi: ['15, 30, 45, 60, …', '15, 20, 25, 30, …', '20, 40, 60, 80, …', '1, 3, 5, 15, …'],
        kunci: 0,
        fungsi: ['penyandian'],
        mediasi: [
          'Bus Merah berangkat setiap berapa menit?',
          'Jika berangkat pertama kali pada menit ke-15, kapan berangkat berikutnya?',
          'Setiap keberangkatan berjarak sama. Daftar mana yang jaraknya selalu 15?',
        ],
      }),
      lPilihan({
        instruksi: 'Pada jadwal Bus Biru (20, 40, 60, 80, …), bilangan 60 berarti …',
        opsi: ['Bus Biru berangkat 60 menit setelah 06.00, yaitu pukul 07.00', 'Ada 60 Bus Biru', 'Bus Biru berangkat setiap 60 menit', 'Bus Biru berangkat pukul 06.60'],
        kunci: 0,
        fungsi: ['penyandian'],
        mediasi: [
          'Bilangan di daftar itu menyatakan apa: jumlah bus, atau menit setelah 06.00?',
          '60 menit sama dengan berapa jam?',
          'Pukul 06.00 ditambah 1 jam adalah pukul …?',
        ],
      }),
      lAngka({
        instruksi: 'Menit ke berapa kedua bus PERTAMA KALI berangkat bersamaan lagi?',
        label: 'Menit ke-',
        jawab: 60,
        periksa: (v) => periksaKpk([15, 20], v),
        fungsi: ['banyak_sumber', 'membandingkan'],
        mediasi: [
          'Gunakan KEDUA jadwal sekaligus. Bilangan mana yang ada di jadwal Merah DAN jadwal Biru?',
          'Tulis jadwal Merah sampai 60 dan jadwal Biru sampai 60, lalu bandingkan.',
          () => garisWaktu([15, 20], 120, { satuan: 'menit' }),
        ],
      }),
      lPilihan({
        instruksi: 'Terjemahkan jawabanmu kembali ke dalam cerita:',
        opsi: ['Kedua bus berangkat bersamaan lagi pukul 07.00', 'Kedua bus berangkat bersamaan lagi pukul 06.60', 'Kedua bus berangkat bersamaan lagi pukul 06.20', 'Ada 60 bus yang berangkat'],
        kunci: 0,
        fungsi: ['penyandian'],
        mediasi: [
          'Jawabanmu adalah "menit setelah 06.00". Ubah menjadi jam.',
          'Apakah ada pukul 06.60 di jam dinding?',
          '06.00 + 60 menit = 06.00 + 1 jam.',
        ],
      }),
    ],
    transendensi: {
      pertanyaan: 'Kapan lagi kamu mengubah cerita menjadi bilangan, lalu mengartikannya kembali?',
      opsi: ['Menghitung uang jajan', 'Membaca jadwal pelajaran', 'Mengerjakan soal cerita', 'Membaca resep masakan'],
    },
  },

  // =================================================================== FASE 2
  {
    id: 'f2-temukan',
    fase: 2,
    judul: 'Menemukan kelipatan persekutuan dan KPK',
    tujuan: 'Menemukan sendiri apa itu kelipatan persekutuan dan KPK dengan bantuan tabel kelipatan.',
    makna: 'Konsep yang kamu temukan sendiri lebih mudah diingat dan dipakai daripada rumus yang dihafal.',
    alat: 'Tabel kelipatan & garis bilangan',
    fungsi: ['pencarian_sistematis', 'membandingkan', 'pelabelan'],
    kartu: {
      judul: 'Situasi',
      teks: 'Lampu merah menyala setiap 6 detik. Lampu biru menyala setiap 9 detik. Keduanya menyala bersamaan pada detik ke-0.',
      sorotan: [{ teks: '6 detik', warna: 'a' }, { teks: '9 detik', warna: 'b' }],
    },
    langkah: () => [
      lTabelKelipatan({
        instruksi: 'Lengkapi tabel: pada detik ke berapa saja setiap lampu menyala?',
        bilangan: [6, 9],
        kolom: 6,
        label: { 6: 'Merah', 9: 'Biru' },
        fungsi: ['pencarian_sistematis', 'ketelitian'],
        mediasi: [
          'Lampu merah menyala pertama kali pada detik ke-6. Kapan menyala lagi?',
          'Setiap kotak di baris merah bertambah 6. Setiap kotak di baris biru bertambah 9.',
          () => garisWaktu([6], 36, { satuan: 'detik' }),
        ],
      }),
      lHimpunan({
        instruksi: 'Lihat tabelmu. Pada detik ke berapa saja kedua lampu menyala BERSAMAAN?',
        label: 'Detik ke-',
        jawab: [18, 36],
        fungsi: ['membandingkan', 'banyak_sumber'],
        mediasi: [
          'Cari bilangan yang ada di baris Merah DAN baris Biru.',
          'Ambil bilangan baris Merah satu per satu: 6, 12, 18, … Apakah ada juga di baris Biru?',
          () => garisWaktu([6, 9], 36, { satuan: 'detik' }),
        ],
      }),
      lPilihan({
        instruksi: 'Bilangan seperti 18 dan 36 (ada di daftar kelipatan 6 DAN kelipatan 9) disebut …',
        opsi: ['kelipatan persekutuan 6 dan 9', 'faktor persekutuan 6 dan 9', 'bilangan prima', 'hasil kali 6 dan 9'],
        kunci: 0,
        fungsi: ['pelabelan'],
        mediasi: [
          '"Persekutuan" berarti dimiliki bersama. 18 dan 36 adalah kelipatan dari siapa saja?',
          'Apakah 18 membagi 6, atau 18 habis dibagi 6? Jadi 18 itu kelipatan atau faktor?',
          'Contoh: 12 adalah kelipatan 3 dan juga kelipatan 4, jadi 12 adalah kelipatan persekutuan 3 dan 4.',
        ],
      }),
      lAngka({
        instruksi: 'Kapan PERTAMA KALI kedua lampu menyala bersamaan lagi?',
        label: 'Detik ke-',
        jawab: 18,
        periksa: (v) => periksaKpk([6, 9], v),
        fungsi: ['membandingkan'],
        mediasi: [
          'Dari kelipatan persekutuan yang kamu temukan, mana yang paling awal?',
          'Bandingkan 18 dan 36. Mana yang lebih kecil?',
          'Pada garis bilangan, titik temu pertama adalah yang paling kiri.',
        ],
      }),
      lPilihan({
        instruksi: 'Rumuskan penemuanmu. KPK dari 6 dan 9 adalah …',
        opsi: ['kelipatan persekutuan 6 dan 9 yang PALING KECIL', 'kelipatan persekutuan 6 dan 9 yang paling besar', 'hasil kali 6 dan 9', 'faktor terbesar dari 6 dan 9'],
        kunci: 0,
        fungsi: ['artikulasi', 'generalisasi'],
        mediasi: [
          'KPK = Kelipatan Persekutuan Terkecil. Apa arti setiap kata itu menurut aktivitas tadi?',
          'Apakah ada kelipatan persekutuan yang paling besar? (Daftarnya terus berlanjut: 18, 36, 54, …)',
          'Hasil kali 6 × 9 = 54. Apakah 54 yang pertama kali bersamaan?',
        ],
      }),
    ],
    transendensi: {
      pertanyaan: 'Di mana lagi ada kejadian yang "terjadi bersamaan lagi"?',
      opsi: ['Jadwal piket dua kelompok', 'Dua lampu yang berkedip', 'Dua bus di terminal', 'Dua teman berlari di lintasan'],
    },
  },
  {
    id: 'f2-dugaan',
    fase: 2,
    judul: 'Menguji dugaan: apakah KPK selalu a × b?',
    tujuan: 'Menguji sebuah dugaan dengan beberapa contoh, lalu menemukan kapan dugaan itu benar.',
    makna: 'Banyak siswa mengira KPK selalu sama dengan hasil kali kedua bilangan. Dengan menguji sendiri, kamu tahu kapan itu benar dan kapan salah.',
    alat: 'Tabel perbandingan',
    fungsi: ['berpikir_hipotetis', 'bukti_logis', 'generalisasi'],
    kartu: { judul: 'Dugaan', teks: 'Dimas menduga: "KPK dua bilangan selalu sama dengan hasil kali kedua bilangan itu." Mari kita uji.' },
    langkah: () => [
      lAngkaGanda({
        instruksi: 'Hitung KPK setiap pasangan (boleh dengan mendaftar kelipatan).',
        medan: [
          { id: 'a', label: 'KPK(4, 5) =', jawab: 20, periksa: (v) => periksaKpk([4, 5], v) },
          { id: 'b', label: 'KPK(3, 7) =', jawab: 21, periksa: (v) => periksaKpk([3, 7], v) },
          { id: 'c', label: 'KPK(9, 12) =', jawab: 36, periksa: (v) => periksaKpk([9, 12], v) },
          { id: 'd', label: 'KPK(6, 10) =', jawab: 30, periksa: (v) => periksaKpk([6, 10], v) },
        ],
        fungsi: ['ketelitian', 'pengetahuan_awal'],
        mediasi: [
          'Pakai cara dari aktivitas "Menemukan KPK": daftar kelipatan, lalu cari yang sama paling kecil.',
          'Tulis kelipatan bilangan yang lebih besar, lalu cek mana yang habis dibagi bilangan lainnya.',
          'Contoh KPK(6, 10): kelipatan 10 adalah 10, 20, 30, … Apakah 30 habis dibagi 6?',
        ],
      }),
      lCentang({
        instruksi: 'Pada pasangan mana KPK SAMA DENGAN hasil kali kedua bilangan?',
        opsi: ['4 dan 5 (4 × 5 = 20)', '3 dan 7 (3 × 7 = 21)', '9 dan 12 (9 × 12 = 108)', '6 dan 10 (6 × 10 = 60)'],
        kunci: [0, 1],
        fungsi: ['membandingkan'],
        mediasi: [
          'Bandingkan KPK yang kamu hitung dengan hasil kali yang tertulis di setiap pilihan.',
          'KPK(9, 12) = 36. Apakah 36 sama dengan 108?',
          'Centang hanya pasangan yang kedua angkanya sama persis.',
        ],
      }),
      lPilihan({
        instruksi: 'Apa yang sama dari pasangan 4 dan 5, serta 3 dan 7?',
        opsi: ['Kedua bilangan tidak punya faktor persekutuan selain 1', 'Kedua bilangan selalu ganjil', 'Kedua bilangan lebih kecil dari 10', 'Salah satunya bilangan genap'],
        kunci: 0,
        fungsi: ['generalisasi', 'berpikir_hipotetis'],
        mediasi: [
          '9 dan 12 sama-sama habis dibagi 3. Bagaimana dengan 4 dan 5?',
          'Tulis faktor 4 dan faktor 5. Faktor apa yang dimiliki keduanya?',
          'Faktor 4: 1, 2, 4. Faktor 5: 1, 5. Hanya 1 yang sama.',
        ],
      }),
      lPilihan({
        instruksi: 'Jadi, dugaan Dimas …',
        opsi: ['benar hanya jika kedua bilangan tidak punya faktor persekutuan selain 1', 'selalu benar', 'selalu salah', 'benar jika kedua bilangan genap'],
        kunci: 0,
        fungsi: ['berpikir_hipotetis', 'artikulasi'],
        mediasi: [
          'Apakah dugaan itu benar untuk SEMUA pasangan yang kamu uji?',
          'Apakah dugaan itu salah untuk SEMUA pasangan?',
          'Pada pasangan mana dugaan benar, dan apa ciri pasangan itu?',
        ],
      }),
      lPilihan({
        instruksi: 'Uji kesimpulanmu: berapa KPK(10, 15)?',
        opsi: [
          '30, karena 10 dan 15 punya faktor persekutuan 5, jadi KPK lebih kecil dari 10 × 15',
          '150, karena 10 × 15 = 150',
          '5, karena 5 adalah faktor persekutuannya',
          '25, karena 10 + 15 = 25',
        ],
        kunci: 0,
        fungsi: ['bukti_logis'],
        mediasi: [
          'Apakah 10 dan 15 punya faktor persekutuan selain 1?',
          'Jika punya, apakah KPK sama dengan hasil kali?',
          'Cek: apakah 30 habis dibagi 10 dan 15?',
        ],
      }),
    ],
    transendensi: {
      pertanyaan: 'Kapan lagi kamu sebaiknya MENGUJI sebuah dugaan sebelum memercayainya?',
      opsi: ['Saat teman memberi jawaban', 'Saat menemukan "rumus cepat"', 'Saat membaca berita', 'Saat jawabanku terasa aneh'],
    },
  },
  {
    id: 'f2-aturan',
    fase: 2,
    judul: 'Menemukan aturan faktorisasi prima',
    tujuan: 'Menemukan sendiri aturan mencari KPK dengan faktorisasi prima, lalu menguji dan merumuskannya.',
    makna: 'Untuk bilangan besar, mendaftar kelipatan terlalu panjang. Aturan yang kamu temukan di sini membuat perhitungan ringkas.',
    alat: 'Pohon faktor & tabel pangkat',
    fungsi: ['analisis_integrasi', 'generalisasi', 'artikulasi'],
    kartu: { judul: 'Fakta', teks: 'Dengan mendaftar kelipatan, kita tahu KPK(12, 40) = 120. Apa hubungan faktorisasi prima 12, 40, dan 120?' },
    langkah: () => [
      lFaktorisasi({ bilangan: [12, 40, 120], instruksi: 'Tulis faktorisasi prima 12, 40, dan 120.' }),
      lPilihan({
        instruksi: 'Perhatikan tabel. Pangkat 2 pada 120 sama dengan …',
        visual: () => tabelPangkat([12, 40, 120]),
        opsi: ['pangkat 2 yang TERTINGGI di antara 12 dan 40', 'pangkat 2 yang terendah di antara 12 dan 40', 'jumlah pangkat 2 dari 12 dan 40', 'selalu 1'],
        kunci: 0,
        fungsi: ['membandingkan', 'analisis_integrasi'],
        mediasi: [
          'Baca kolom "pangkat 2" dari atas ke bawah. Berapa pangkatnya pada 12, 40, dan 120?',
          'Pangkat 2 pada 12 adalah 2, pada 40 adalah 3. Pada 120?',
          'Jika pangkatnya dijumlahkan, hasilnya 5. Apakah pangkat 2 pada 120 sama dengan 5?',
        ],
      }),
      lPilihan({
        instruksi: 'Faktor 3 hanya ada pada 12, dan faktor 5 hanya ada pada 40. Apakah keduanya ikut menjadi faktor 120?',
        visual: () => tabelPangkat([12, 40, 120]),
        opsi: [
          'Ya. Faktor yang hanya muncul di salah satu bilangan tetap ikut',
          'Tidak. Hanya faktor yang dimiliki bersama yang ikut',
          'Hanya faktor 3 yang ikut',
        ],
        kunci: 0,
        fungsi: ['generalisasi', 'analisis_integrasi'],
        mediasi: [
          'Lihat baris 120 pada tabel. Berapa pangkat 3? Berapa pangkat 5?',
          'Jika pangkatnya bukan 0, berarti faktor itu ikut.',
          '120 harus habis dibagi 12 (yang punya faktor 3) DAN 40 (yang punya faktor 5). Bisakah tanpa faktor 3 atau 5?',
        ],
      }),
      lPilihan({
        instruksi: 'Rumuskan aturanmu. KPK diperoleh dengan …',
        opsi: [
          'mengalikan SEMUA faktor prima yang muncul, masing-masing dengan pangkat TERTINGGI',
          'mengalikan faktor prima yang SAMA saja, dengan pangkat terendah',
          'menjumlahkan semua pangkat',
          'mengalikan kedua bilangan',
        ],
        kunci: 0,
        fungsi: ['artikulasi', 'generalisasi'],
        mediasi: [
          'Faktor prima mana saja yang muncul di 120: hanya yang dimiliki bersama, atau semuanya?',
          'Pangkat mana yang dipilih: tertinggi atau terendah?',
          'Aturan "faktor yang sama, pangkat terendah" adalah aturan FPB. KPK kebalikannya.',
        ],
      }),
      lAngka({
        instruksi: 'Uji aturanmu: KPK(14, 21) = …',
        label: 'KPK(14, 21) =',
        jawab: 42,
        periksa: (v) => periksaKpk([14, 21], v),
        fungsi: ['bukti_logis', 'pengetahuan_awal'],
        mediasi: [
          '14 = 2 × 7 dan 21 = 3 × 7. Faktor prima apa saja yang muncul?',
          'Ambil setiap faktor dengan pangkat tertingginya: 2, 3, dan 7. Kalikan.',
          'Cek jawabanmu: apakah habis dibagi 14 DAN 21?',
        ],
      }),
    ],
    transendensi: {
      pertanyaan: 'Kapan aturan faktorisasi prima lebih menguntungkan daripada mendaftar kelipatan?',
      opsi: ['Saat bilangannya besar', 'Saat ada tiga bilangan atau lebih', 'Saat bilangannya kecil sekali', 'Selalu'],
    },
  },
  {
    id: 'f2-venn',
    fase: 2,
    judul: 'KPK atau FPB? Diagram Venn faktor prima',
    tujuan: 'Membedakan KPK dan FPB dengan diagram Venn faktor prima, lalu menentukan mana yang dibutuhkan sebuah cerita.',
    makna: 'KPK dan FPB sering tertukar. Diagram Venn memperlihatkan perbedaannya dalam satu gambar.',
    alat: 'Diagram Venn',
    fungsi: ['visualisasi', 'membandingkan', 'mendefinisikan_masalah'],
    kartu: { judul: 'Diagram', teks: '20 = 2 × 2 × 5 dan 30 = 2 × 3 × 5. Faktor prima milik bersama ditaruh di bagian tengah diagram.' },
    langkah: () => [
      lPilihan({
        instruksi: 'Faktor prima apa yang ada di BAGIAN TENGAH (milik 20 dan 30)?',
        visual: () => diagramVenn(20, 30),
        opsi: ['2 dan 5', '2, 2, dan 5', '3 dan 5', '2 saja'],
        kunci: 0,
        fungsi: ['visualisasi', 'membandingkan'],
        mediasi: [
          'Faktor prima mana yang muncul di 20 DAN di 30?',
          '20 punya dua angka 2, sedangkan 30 hanya punya satu. Berapa angka 2 yang dimiliki bersama?',
          'Lihat angka yang berada di dalam kedua lingkaran sekaligus.',
        ],
      }),
      lAngka({
        instruksi: 'Kalikan SEMUA faktor di diagram (kiri × tengah × kanan).',
        visual: () => diagramVenn(20, 30),
        label: 'Hasil kali semua =',
        jawab: 60,
        periksa: (v) => periksaKpk([20, 30], v),
        fungsi: ['analisis_integrasi'],
        mediasi: [
          'Ada berapa angka di seluruh diagram? Kalikan semuanya.',
          'Kiri: 2. Tengah: 2 dan 5. Kanan: 3.',
          '2 × 2 × 5 × 3 = …',
        ],
      }),
      lAngka({
        instruksi: 'Kalikan faktor di BAGIAN TENGAH saja.',
        visual: () => diagramVenn(20, 30),
        label: 'Hasil kali tengah =',
        jawab: 10,
        periksa: (v) => periksaFpb([20, 30], v),
        fungsi: ['analisis_integrasi'],
        mediasi: [
          'Angka mana saja yang ada di irisan kedua lingkaran?',
          'Tengah: 2 dan 5.',
          '2 × 5 = …',
        ],
      }),
      lPilihan({
        instruksi: 'Hasil kali SEMUA faktor (60) dan hasil kali bagian TENGAH (10) berturut-turut adalah …',
        visual: () => diagramVenn(20, 30),
        opsi: ['KPK dan FPB', 'FPB dan KPK', 'keduanya KPK', 'keduanya FPB'],
        kunci: 0,
        acakOpsi: false,
        fungsi: ['pelabelan', 'generalisasi'],
        mediasi: [
          'Apakah 60 habis dibagi 20 dan 30? Jadi 60 itu kelipatan atau faktor?',
          'Apakah 20 dan 30 habis dibagi 10? Jadi 10 itu kelipatan atau faktor?',
          'KPK = kelipatan bersama terkecil. FPB = faktor (pembagi) bersama terbesar.',
        ],
      }),
      lPilihan({
        instruksi: 'Cerita: "28 apel dan 42 jeruk dibagikan ke kantong sebanyak-banyaknya, dengan isi setiap kantong sama." Cerita ini mencari …',
        opsi: ['FPB, karena membagi sama banyak', 'KPK, karena mencari kelipatan bersama'],
        kunci: 0,
        acakOpsi: false,
        fungsi: ['mendefinisikan_masalah'],
        mediasi: [
          'Apakah jawabannya akan LEBIH KECIL dari 28 (membagi) atau LEBIH BESAR (kelipatan)?',
          'Kata "dibagikan … sama" dan "sebanyak-banyaknya" menunjukkan apa?',
          'Bandingkan dengan cerita "kapan bersamaan lagi" yang mencari kelipatan.',
        ],
      }),
      lPilihan({
        instruksi: 'Cerita: "Pompa A menyala setiap 14 menit, pompa B setiap 21 menit. Kapan keduanya menyala bersamaan lagi?" Cerita ini mencari …',
        opsi: ['KPK, karena waktunya harus kelipatan kedua bilangan', 'FPB, karena mencari pembagi bersama'],
        kunci: 0,
        acakOpsi: false,
        fungsi: ['mendefinisikan_masalah'],
        mediasi: [
          'Apakah waktu bersamaan lagi lebih kecil atau lebih besar dari 14 menit?',
          'Pompa A menyala pada menit 14, 28, 42, … Itu kelipatan atau faktor?',
          'Kata "bersamaan lagi" biasanya mencari kelipatan.',
        ],
      }),
    ],
    transendensi: {
      pertanyaan: 'Alat mana yang akan kamu pakai saat ragu memilih KPK atau FPB?',
      opsi: ['Diagram Venn faktor prima', 'Memperkirakan: jawabannya lebih besar atau lebih kecil?', 'Mencari kata kunci di cerita', 'Membuka catatan'],
    },
  },

  // =================================================================== FASE 3
  {
    id: 'f3-periksa',
    fase: 3,
    judul: 'Periksa sebelum percaya',
    tujuan: 'Menilai jawaban orang lain dengan bukti matematis, bukan dengan menebak.',
    makna: 'Kamu tidak perlu selalu bertanya ke guru. Dengan bukti, kamu bisa memeriksa jawaban sendiri.',
    alat: 'Daftar syarat KPK',
    fungsi: ['bukti_logis', 'artikulasi', 'ketelitian'],
    kartu: { judul: 'Tiga jawaban', teks: 'Tiga siswa mencari KPK(9, 15). Dodi menjawab 135, Sinta menjawab 3, dan Rudi menjawab 45.' },
    langkah: () => [
      lPilihan({
        instruksi: 'Periksa jawaban Sinta (3). Apakah 3 kelipatan 9?',
        opsi: ['Tidak. 3 lebih kecil dari 9, jadi 3 adalah faktor, bukan kelipatan', 'Ya, karena 9 habis dibagi 3'],
        kunci: 0,
        acakOpsi: false,
        fungsi: ['bukti_logis'],
        mediasi: [
          'Kelipatan 9 adalah 9, 18, 27, … Apakah 3 ada di daftar itu?',
          '"9 habis dibagi 3" berarti 3 adalah faktor 9 atau kelipatan 9?',
          'KPK tidak mungkin lebih kecil dari bilangan terbesarnya.',
        ],
      }),
      lPilihan({
        instruksi: 'Jawaban Dodi (135) habis dibagi 9 dan 15. Apakah 135 pasti KPK?',
        opsi: ['Belum tentu. Harus dicek apakah ada kelipatan persekutuan yang lebih kecil', 'Ya, karena sudah habis dibagi keduanya'],
        kunci: 0,
        acakOpsi: false,
        fungsi: ['berpikir_hipotetis'],
        mediasi: [
          'KPK punya dua syarat. Habis dibagi keduanya adalah syarat pertama. Apa syarat kedua?',
          'Apakah 135 yang PALING KECIL?',
          '135 = 9 × 15. Ingat penemuanmu tentang kapan KPK = hasil kali.',
        ],
      }),
      lAngka({
        instruksi: 'Bagi 135 dengan 3. Apakah hasilnya masih habis dibagi 9 dan 15? Tulis hasil baginya:',
        label: '135 : 3 =',
        jawab: 45,
        fungsi: ['ketelitian'],
        mediasi: ['Hitung 135 : 3.', '3 × 40 = 120, sisanya 15. 15 : 3 = …', 'Lalu cek: 45 : 9 = ? dan 45 : 15 = ?'],
      }),
      lPilihan({
        instruksi: 'Siapa yang benar, dan apa buktinya?',
        opsi: [
          'Rudi: 45 habis dibagi 9 dan 15, dan tidak ada kelipatan persekutuan yang lebih kecil',
          'Dodi: 135 = 9 × 15',
          'Sinta: 3 membagi 9 dan 15',
          'Semuanya benar',
        ],
        kunci: 0,
        fungsi: ['artikulasi', 'bukti_logis'],
        mediasi: [
          'Jawaban yang benar harus memenuhi KEDUA syarat KPK.',
          'Kelipatan 15: 15, 30, 45. Mana yang pertama habis dibagi 9?',
          'Bukti yang kuat menyebut kedua syarat, bukan hanya cara menghitung.',
        ],
      }),
      lPilihan({
        instruksi: 'Kesalahan Sinta adalah …',
        opsi: ['ia mencari FPB (pembagi bersama), padahal yang ditanya KPK', 'ia salah menghitung perkalian', 'ia lupa menuliskan satuan', 'tidak ada, jawabannya benar'],
        kunci: 0,
        fungsi: ['mendefinisikan_masalah'],
        mediasi: ['3 membagi 9 dan 15. Bilangan seperti itu disebut apa?', 'Apa yang ditanyakan soal: kelipatan atau pembagi?', 'Ingat diagram Venn: bagian tengah = FPB.'],
      }),
    ],
    transendensi: {
      pertanyaan: 'Sebelum memercayai sebuah jawaban KPK, aku akan …',
      opsi: ['Mengecek apakah habis dibagi setiap bilangan', 'Mencari apakah ada yang lebih kecil', 'Membuka catatan', 'Membandingkan dengan perkiraanku'],
    },
  },
  {
    id: 'f3-transfer',
    fase: 3,
    judul: 'KPK di sekitarmu',
    tujuan: 'Memakai KPK pada situasi baru yang belum pernah kamu lihat.',
    makna: 'Konsep yang benar-benar dipahami bisa dipakai di mana saja, bukan hanya pada soal yang mirip.',
    alat: 'Semua alat yang sudah kamu kenal',
    fungsi: ['mendefinisikan_masalah', 'penyandian', 'pengetahuan_awal'],
    kartu: {
      judul: 'Dua situasi',
      teks: 'Situasi 1: Obat A diminum setiap 3 jam, obat B setiap 4 jam. Pukul 06.00 keduanya diminum bersamaan. Situasi 2: Ubin berukuran 6 cm × 15 cm disusun tanpa diputar hingga membentuk persegi sekecil mungkin.',
      sorotan: [{ teks: 'Situasi 1', warna: 'a' }, { teks: 'Situasi 2', warna: 'b' }],
    },
    langkah: () => [
      lPilihan({
        instruksi: 'Situasi 1: konsep apa yang dipakai untuk mencari kapan kedua obat diminum bersamaan lagi?',
        opsi: ['KPK', 'FPB'],
        kunci: 0,
        acakOpsi: false,
        fungsi: ['mendefinisikan_masalah'],
        mediasi: ['Apakah waktunya akan lebih lama dari 3 jam?', 'Obat A diminum pada jam ke-3, 6, 9, … Itu kelipatan atau faktor?', 'Kata kunci: "bersamaan lagi".'],
      }),
      lAngka({
        instruksi: 'Situasi 1: setelah berapa jam kedua obat diminum bersamaan lagi?',
        label: 'Setelah',
        satuan: 'jam',
        jawab: 12,
        periksa: (v) => periksaKpk([3, 4], v),
        fungsi: ['pengetahuan_awal'],
        mediasi: ['Daftar jam minum obat A: 3, 6, 9, 12, … Obat B?', 'Bilangan pertama yang ada di kedua daftar?', () => garisWaktu([3, 4], 24, { satuan: 'jam' })],
      }),
      lWaktu({
        instruksi: 'Situasi 1: pukul berapa kedua obat diminum bersamaan lagi?',
        jawab: '18.00',
        fungsi: ['penyandian'],
        mediasi: ['Mulai dari pukul 06.00.', 'Tambahkan jawaban langkah sebelumnya (dalam jam).', '06.00 + 12 jam = …'],
      }),
      lAngka({
        instruksi: 'Situasi 2: berapa panjang sisi persegi terkecil?',
        label: 'Sisi =',
        satuan: 'cm',
        jawab: 30,
        periksa: (v) => periksaKpk([6, 15], v),
        fungsi: ['mendefinisikan_masalah', 'pengetahuan_awal'],
        mediasi: [
          'Panjang sisi mendatar harus kelipatan 6 (lebar ubin). Panjang sisi tegak harus kelipatan …?',
          'Persegi berarti kedua sisi sama panjang. Jadi sisinya kelipatan 6 DAN kelipatan 15.',
          'Yang terkecil dari kelipatan bersama itu adalah …?',
        ],
      }),
      lAngka({
        instruksi: 'Situasi 2: berapa ubin yang dibutuhkan?',
        label: 'Banyak ubin',
        satuan: 'ubin',
        jawab: 10,
        fungsi: ['analisis_integrasi'],
        mediasi: ['Berapa ubin dalam satu baris (30 : 6)?', 'Berapa baris yang dibutuhkan (30 : 15)?', 'Kalikan banyak ubin per baris dengan banyak baris.'],
      }),
    ],
    transendensi: {
      pertanyaan: 'Situasi apa lagi yang bisa kamu selesaikan dengan KPK?',
      opsi: ['Jadwal kegiatan yang berulang', 'Menyusun benda agar ukurannya sama', 'Roda gigi yang berputar', 'Alarm yang berbunyi bersamaan'],
    },
  },
  {
    id: 'f3-refleksi',
    fase: 3,
    judul: 'Refleksi: cara berpikirku',
    tujuan: 'Melihat kembali cara berpikirmu: apa yang membantu dan apa yang masih sulit.',
    makna: 'Mengenali cara berpikir sendiri membantumu belajar hal baru dengan lebih mudah. Tidak ada jawaban benar atau salah di sini.',
    alat: 'Refleksi',
    fungsi: ['reflektif'],
    kartu: null,
    langkah: () => [
      lRefleksiCentang({
        instruksi: 'Alat mana yang paling membantumu memahami KPK?',
        opsi: ['Tabel kelipatan', 'Garis bilangan', 'Pohon faktor', 'Diagram Venn', 'Pertanyaan "Bantu aku berpikir"', 'Catatan'],
      }),
      lRefleksiCentang({
        instruksi: 'Bagian mana yang masih terasa sulit?',
        opsi: ['Mendaftar kelipatan', 'Faktorisasi prima', 'Memilih KPK atau FPB', 'Memahami soal cerita yang panjang', 'Mengubah jawaban kembali ke cerita', 'Tidak ada'],
      }),
      lRefleksiCentang({
        instruksi: 'Bagaimana kamu memeriksa jawaban KPK sekarang?',
        opsi: ['Mengecek apakah habis dibagi setiap bilangan', 'Mencari apakah ada yang lebih kecil', 'Memperkirakan dulu jawabannya', 'Masih bertanya ke guru'],
      }),
      lRefleksiTeks({ instruksi: 'Tulis satu hal yang sekarang kamu pahami tentang KPK.' }),
    ],
    transendensi: null,
  },
];

export const aktivitasFase = (fase) => AKTIVITAS.filter((a) => a.fase === fase);
export const cariAktivitas = (fase, nomor) => aktivitasFase(fase)[nomor - 1] || null;
export const JUMLAH_AKTIVITAS = Object.fromEntries([1, 2, 3].map((f) => [f, aktivitasFase(f).length]));
