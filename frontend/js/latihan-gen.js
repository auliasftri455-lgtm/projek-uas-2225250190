// Pembuat soal latihan bertingkat — Fase 3 RMT (praktik konstruksi kognitif konseptual).
// Setiap langkah: isian, pemeriksa, ringkasan, fungsi kognitif, 3 pertanyaan mediasi, dan kunci contoh.

import { isianAngka, isianDaftar } from './components/isian.js';
import { diagramVenn, garisWaktu } from './components/visual.js';
import { faktorisasi, fpb, kpk, prima } from './kpk.js';
import { periksaFpb, periksaKelipatan, periksaKpk } from './pemeriksa.js';
import { lCentang, lFaktorisasi, lPilihan } from './rmt/langkah.js';
import { acak } from './ui.js';

export const LEVEL = {
  1: { judul: 'Daftar kelipatan', keterangan: 'KPK dua bilangan kecil' },
  2: { judul: 'Faktorisasi prima', keterangan: 'KPK dua bilangan, lalu buktikan' },
  3: { judul: 'Tiga bilangan', keterangan: 'KPK tiga bilangan, lalu buktikan' },
  4: { judul: 'KPK atau FPB?', keterangan: 'Soal cerita pendek' },
  5: { judul: 'Saring informasi', keterangan: 'Soal cerita dengan informasi tambahan' },
};
export const SOAL_PER_LEVEL = 5;

const acakDari = (arr, rng) => arr[Math.floor(rng() * arr.length)];
const rentang = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** Semua faktor primanya <= 7, sesuai bilangan yang lazim di buku SMP. */
const faktorKecil = (n) => Object.keys(faktorisasi(n)).every((p) => Number(p) <= 7);
/** [8, 12] -> "8 dan 12"; [4, 6, 9] -> "4, 6, dan 9" */
const gabung = (b) => (b.length <= 2 ? b.join(' dan ') : `${b.slice(0, -1).join(', ')}, dan ${b[b.length - 1]}`);

function pasangan(syarat, daftar, banyak, rng) {
  const kandidat = [];
  for (const a of daftar) for (const b of daftar) if (a < b && syarat(a, b)) kandidat.push([a, b]);
  return acak(kandidat, rng).slice(0, banyak).map((p) => (rng() < 0.5 ? p : [p[1], p[0]]));
}

// ---------------------------------------------------------------- langkah umum

function langkahKelipatan(n, minimal) {
  return {
    instruksi: `Tulis ${minimal} kelipatan pertama dari ${n}.`,
    fungsi: ['pencarian_sistematis', 'ketelitian'],
    buatIsian: () => {
      const d = isianDaftar({ bilangan: [n] });
      return { el: d.el, nilai: () => d.nilai()[n], isi: (v) => d.isi({ [n]: v }) };
    },
    periksa: (v) => periksaKelipatan(n, v, minimal),
    ringkas: (v) => `Kelipatan ${n}: ${v}`,
    kunciContoh: Array.from({ length: minimal }, (_, i) => n * (i + 1)).join(', '),
    mediasi: [
      `Apa arti "kelipatan ${n}"? Bilangan apa yang kamu dapat jika ${n} dikali 1, 2, 3, …?`,
      `Jika bilangan pertama ${n}, berapa yang harus ditambahkan untuk mendapat bilangan berikutnya?`,
      () => garisWaktu([n], n * minimal),
    ],
  };
}

function langkahKpk(bilangan, { instruksi, mediasi } = {}) {
  const k = kpk(...bilangan);
  const daftar = bilangan.join(', ');
  return {
    instruksi: instruksi || `Tentukan KPK(${daftar}).`,
    fungsi: ['analisis_integrasi', 'generalisasi'],
    buatIsian: () => isianAngka({ label: `KPK(${daftar}) =` }),
    periksa: (v) => periksaKpk(bilangan, v),
    ringkas: (v) => `KPK(${daftar}) = ${v}`,
    kunciContoh: String(k),
    mediasi: mediasi || [
      'Faktor prima apa saja yang muncul di faktorisasimu? Semuanya ikut, atau hanya yang dimiliki bersama?',
      'Untuk setiap faktor prima, pangkat mana yang kamu pilih: yang tertinggi atau yang terendah? Mengapa?',
      bilangan.length === 2
        ? () => diagramVenn(bilangan[0], bilangan[1])
        : 'Ingat aturan yang kamu temukan: kalikan SEMUA faktor prima, masing-masing dengan pangkat TERTINGGI.',
    ],
  };
}

/** Artikulasi bukti logis: mengapa jawaban itu PASTI KPK (dua syarat KPK). */
function langkahBukti(bilangan, rng) {
  const k = kpk(...bilangan);
  const daftar = bilangan.join(', ');
  return {
    ...lPilihan({
      instruksi: `Buktikan: mengapa ${k} pasti KPK(${daftar})?`,
      opsi: [
        `${k} habis dibagi ${gabung(bilangan)}, dan tidak ada kelipatan persekutuan yang lebih kecil`,
        'Karena KPK selalu sama dengan hasil kali semua bilangannya',
        `Karena ${k} adalah bilangan terbesar yang membagi ${gabung(bilangan)}`,
        'Karena setiap bilangan yang lebih besar dari semua bilangan itu adalah KPK',
      ],
      kunci: 0,
      fungsi: ['bukti_logis', 'artikulasi'],
      benar: 'Benar! Bukti KPK selalu memuat dua syarat: kelipatan semua bilangan, dan yang paling kecil.',
      mediasi: [
        'Apa saja syarat sebuah bilangan disebut KPK? Ingat arti setiap huruf K-P-K.',
        'Syarat 1: kelipatan semua bilangan. Syarat 2: …?',
        '"Bilangan terbesar yang membagi" adalah definisi FPB, bukan KPK.',
      ],
      rng,
    }),
  };
}

// ---------------------------------------------------------------- level 1–3

function soalLevel1([a, b]) {
  const minimal = 6;
  return {
    teks: `Tentukan KPK dari ${a} dan ${b} dengan mendaftar kelipatannya.`,
    sorotan: [],
    langkah: [
      langkahKelipatan(a, minimal),
      langkahKelipatan(b, minimal),
      langkahKpk([a, b], {
        instruksi: 'Bilangan terkecil yang ada di KEDUA daftar adalah …',
        mediasi: [
          'Lihat ringkasan di atas. Bilangan mana yang muncul di KEDUA daftar?',
          'Dari bilangan-bilangan yang sama itu, mana yang paling kecil?',
          () => garisWaktu([a, b], kpk(a, b) * 2),
        ],
      }),
    ],
  };
}

function soalLevel2([a, b], rng) {
  return {
    teks: `Tentukan KPK dari ${a} dan ${b} dengan faktorisasi prima.`,
    sorotan: [],
    langkah: [lFaktorisasi({ bilangan: [a] }), lFaktorisasi({ bilangan: [b] }), langkahKpk([a, b]), langkahBukti([a, b], rng)],
  };
}

function soalLevel3(bilangan, rng) {
  return {
    teks: `Tentukan KPK dari ${bilangan.join(', ')}.`,
    sorotan: [],
    langkah: [lFaktorisasi({ bilangan }), langkahKpk(bilangan), langkahBukti(bilangan, rng)],
  };
}

// ---------------------------------------------------------------- level 4–5 (soal cerita)

function langkahKonsep(cerita, rng) {
  const kpkDicari = cerita.konsep === 'KPK';
  return lPilihan({
    instruksi: 'Apa yang sebenarnya ditanyakan soal ini?',
    opsi: ['KPK (mencari kelipatan bersama terkecil)', 'FPB (mencari pembagi bersama terbesar)'],
    kunci: kpkDicari ? 0 : 1,
    acakOpsi: false,
    fungsi: ['mendefinisikan_masalah'],
    benar: kpkDicari ? 'Benar! Soal ini mencari waktu/jumlah yang merupakan kelipatan bersama.' : 'Benar! Soal ini membagi sama banyak, jadi mencari pembagi bersama.',
    salah: 'Belum tepat. Apakah jawabannya akan lebih besar dari bilangan di soal (kelipatan) atau lebih kecil (pembagi)?',
    mediasi: [
      'Baca kalimat terakhir. Apa yang diminta: kapan "bersamaan lagi", atau "dibagi sama banyak"?',
      'Apakah jawabannya akan LEBIH BESAR dari bilangan di soal? Jika ya, itu kelipatan.',
      'Bayangkan diagram Venn: KPK = semua faktor, FPB = bagian tengah saja.',
    ],
    rng,
  });
}

function langkahJawabCerita(cerita) {
  const { bilangan, satuan, konsep } = cerita;
  const kunci = konsep === 'KPK' ? kpk(...bilangan) : fpb(...bilangan);
  return {
    instruksi: 'Hitung jawabannya.',
    fungsi: ['penyandian', 'analisis_integrasi'],
    buatIsian: () => isianAngka({ label: 'Jawaban', satuan }),
    periksa: (v) => (konsep === 'KPK' ? periksaKpk(bilangan, v) : periksaFpb(bilangan, v)),
    ringkas: (v) => `Jawaban: ${v} ${satuan}`,
    kunciContoh: String(kunci),
    mediasi: [
      `Bilangan mana dari cerita yang kamu pakai? Ubah ceritanya menjadi ${konsep}(…).`,
      `Cara mana yang paling cocok untuk ${bilangan.join(', ')}: daftar kelipatan, faktorisasi, atau diagram Venn?`,
      konsep === 'KPK' ? () => garisWaktu(bilangan, null, { satuan }) : () => diagramVenn(bilangan[0], bilangan[1]),
    ],
  };
}

function langkahSaring(cerita) {
  return lCentang({
    instruksi: 'Centang informasi yang DIPERLUKAN untuk menjawab.',
    opsi: cerita.info,
    kunci: cerita.info_relevan,
    fungsi: ['banyak_sumber', 'mendefinisikan_masalah'],
    mediasi: [
      'Baca pertanyaannya dulu (kalimat terakhir). Apa yang ditanyakan?',
      'Untuk setiap informasi, tanyakan: jika angka ini diubah, apakah jawabannya ikut berubah?',
      'Harga, jumlah orang, atau jam buka biasanya tidak dipakai untuk soal KPK/FPB.',
    ],
  });
}

function soalCerita(cerita, level, rng) {
  return {
    teks: cerita.teks,
    sorotan: level === 4 ? cerita.sorotan || [] : [], // level 5 tanpa sorotan: siswa menyaring sendiri
    langkah:
      level === 5
        ? [langkahSaring(cerita), langkahKonsep(cerita, rng), langkahJawabCerita(cerita)]
        : [langkahKonsep(cerita, rng), langkahJawabCerita(cerita)],
  };
}

// ---------------------------------------------------------------- titik masuk

export function buatSoalLevel(level, bankCerita, rng = Math.random) {
  level = Number(level);
  if (level === 1) {
    const ps = pasangan((a, b) => kpk(a, b) / a <= 6 && kpk(a, b) / b <= 6 && kpk(a, b) !== b, rentang(2, 12), SOAL_PER_LEVEL, rng);
    return ps.map(soalLevel1);
  }
  if (level === 2) {
    const komposit = rentang(12, 60).filter((n) => !prima(n) && faktorKecil(n));
    const ps = pasangan((a, b) => kpk(a, b) <= 360 && kpk(a, b) !== b && fpb(a, b) > 1, komposit, SOAL_PER_LEVEL, rng);
    return ps.map((p) => soalLevel2(p, rng));
  }
  if (level === 3) {
    const hasil = [];
    let coba = 0;
    while (hasil.length < SOAL_PER_LEVEL && coba < 2000) {
      coba += 1;
      const t = [acakDari(rentang(2, 20), rng), acakDari(rentang(2, 20), rng), acakDari(rentang(2, 20), rng)];
      if (new Set(t).size !== 3) continue;
      const k = kpk(...t);
      const hasilKali = t[0] * t[1] * t[2];
      // KPK harus lebih kecil dari hasil kali agar bukti "KPK = hasil kali" jelas salah.
      if (k <= 180 && k < hasilKali && t.filter((n) => !prima(n)).length >= 2 && !t.includes(k) && !hasil.some((x) => x.join() === t.join())) {
        hasil.push(t);
      }
    }
    return hasil.map((t) => soalLevel3(t, rng));
  }
  const cerita = bankCerita?.level?.[level] || [];
  return acak(cerita, rng).slice(0, SOAL_PER_LEVEL).map((c) => soalCerita(c, level, rng));
}

/** Bintang per soal: 3 tanpa bantuan mediasi, 2 dengan 1 bantuan, 1 dengan 2 bantuan atau lebih. */
export function hitungBintang(mediasiTerpakai) {
  if (mediasiTerpakai === 0) return 3;
  if (mediasiTerpakai === 1) return 2;
  return 1;
}
