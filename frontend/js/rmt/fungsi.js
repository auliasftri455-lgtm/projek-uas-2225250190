// Fungsi kognitif Rigorous Mathematical Thinking (RMT), diadaptasi dari Kinard & Kozulin (2008).
// Hanya fungsi yang benar-benar dilatih di aplikasi ini yang dicantumkan. Lihat docs/06-PENDEKATAN-RMT.md.

export const LEVEL_FUNGSI = {
  1: 'Level 1 — Fungsi kognitif umum (berpikir kualitatif)',
  2: 'Level 2 — Berpikir kuantitatif dengan ketelitian',
  3: 'Level 3 — Berpikir relasional-abstrak (logis)',
};

export const FUNGSI = {
  pelabelan: { level: 1, nama: 'Pelabelan', arti: 'Memberi nama yang tepat pada pola atau konsep.' },
  visualisasi: { level: 1, nama: 'Visualisasi', arti: 'Membayangkan atau menggambarkan hubungan bilangan.' },
  membandingkan: { level: 1, nama: 'Membandingkan', arti: 'Mencari yang sama dan yang berbeda.' },
  pencarian_sistematis: { level: 1, nama: 'Pencarian sistematis', arti: 'Mencari dengan urutan agar tidak ada yang terlewat.' },
  banyak_sumber: { level: 1, nama: 'Memakai lebih dari satu sumber informasi', arti: 'Menggabungkan beberapa informasi sekaligus.' },
  penyandian: { level: 1, nama: 'Menyandikan & menerjemahkan', arti: 'Mengubah cerita menjadi bilangan/simbol, dan sebaliknya.' },
  analisis_integrasi: { level: 2, nama: 'Menganalisis–mengintegrasikan', arti: 'Mengurai menjadi bagian, lalu menyatukannya kembali.' },
  generalisasi: { level: 2, nama: 'Menggeneralisasi', arti: 'Menemukan aturan yang berlaku untuk banyak contoh.' },
  ketelitian: { level: 2, nama: 'Ketelitian', arti: 'Bekerja dengan tepat dan memeriksa setiap bilangan.' },
  pengetahuan_awal: { level: 3, nama: 'Mengaktifkan pengetahuan sebelumnya', arti: 'Memakai apa yang sudah dipelajari untuk masalah baru.' },
  mendefinisikan_masalah: { level: 3, nama: 'Mendefinisikan masalah', arti: 'Menentukan apa yang sebenarnya ditanyakan.' },
  berpikir_hipotetis: { level: 3, nama: 'Berpikir hipotetis-inferensial', arti: 'Membuat dugaan lalu mengujinya.' },
  bukti_logis: { level: 3, nama: 'Memberikan bukti logis', arti: 'Menunjukkan mengapa sebuah jawaban pasti benar.' },
  artikulasi: { level: 3, nama: 'Mengartikulasikan bukti', arti: 'Menyatakan alasan dengan kalimat matematis yang jelas.' },
  reflektif: { level: 3, nama: 'Berpikir reflektif', arti: 'Melihat kembali cara berpikir sendiri.' },
};

export const namaFungsi = (id) => FUNGSI[id]?.nama ?? id;
