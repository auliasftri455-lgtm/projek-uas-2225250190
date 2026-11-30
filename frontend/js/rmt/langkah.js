// Pembuat langkah aktivitas. Setiap langkah berbentuk:
// {
//   instruksi, fungsi: [id fungsi kognitif RMT], mediasi: [pertanyaan 1, 2, 3 (teks atau fungsi → elemen)],
//   visual?: () => elemen,                // alat psikologis yang tampil di atas isian
//   buatIsian: () => { el, nilai(), isi() },
//   periksa: (nilai) => { benar, pesan }, ringkas: (nilai) => teks,
//   kunciContoh,                          // satu jawaban benar, dipakai uji otomatis
//   bebas?: true                          // refleksi: tidak ada benar/salah
// }
// Mediasi mengikuti MLE (Feuerstein): pertanyaan 1 = fokus pada tujuan, 2 = fokus pada proses,
// 3 = contoh/model atau alat psikologis. Mediasi BERTANYA, tidak memberikan jawaban.

import {
  angkaGanda, centang, isianAngka, isianPangkat, isianTabelKelipatan, isianTeks, isianWaktu, pilihanGanda,
} from '../components/isian.js';
import { pohonFaktor } from '../components/visual.js';
import { faktorisasi, formatFaktorisasi } from '../kpk.js';
import {
  parseFaktorisasi, periksaAngka, periksaCentang, periksaFaktorisasi, periksaHimpunan, periksaPilihan,
  periksaTabelKelipatan, periksaWaktu,
} from '../pemeriksa.js';
import { acak } from '../ui.js';

const SALAH_BAWAAN = 'Belum tepat. Ketuk "🤔 Bantu aku berpikir" bila perlu.';

export function lPilihan({ instruksi, opsi, kunci, fungsi, mediasi, benar, salah, acakOpsi = true, visual, rng = Math.random }) {
  const urut = acakOpsi ? acak(opsi.map((_, i) => i), rng) : opsi.map((_, i) => i);
  const tampil = urut.map((i) => opsi[i]);
  const k = urut.indexOf(kunci);
  return {
    instruksi, fungsi, mediasi, visual,
    buatIsian: () => pilihanGanda({ opsi: tampil }),
    periksa: (v) => periksaPilihan(v, k, benar || 'Benar!', salah || SALAH_BAWAAN),
    ringkas: (v) => tampil[v] ?? '',
    kunciContoh: k,
  };
}

export function lCentang({ instruksi, opsi, kunci, fungsi, mediasi, visual }) {
  return {
    instruksi, fungsi, mediasi, visual,
    buatIsian: () => centang({ opsi }),
    periksa: (v) => periksaCentang(v, kunci),
    ringkas: (v) => v.map((i) => opsi[i]).join('; '),
    kunciContoh: [...kunci],
  };
}

/** Satu isian angka. `periksa` bawaan: harus sama dengan `jawab`. */
export function lAngka({ instruksi, label = 'Jawaban', satuan = '', jawab, periksa, fungsi, mediasi, visual }) {
  return {
    instruksi, fungsi, mediasi, visual,
    buatIsian: () => isianAngka({ label, satuan, mode: 'decimal' }),
    periksa: periksa || ((v) => periksaAngka(v, jawab)),
    ringkas: (v) => `${label} ${v}${satuan ? ` ${satuan}` : ''}`.trim(),
    kunciContoh: String(jawab),
  };
}

/** Beberapa isian angka. medan: [{ id, label, satuan?, jawab, periksa? }] */
export function lAngkaGanda({ instruksi, medan, fungsi, mediasi, visual }) {
  return {
    instruksi, fungsi, mediasi, visual,
    buatIsian: () => angkaGanda({ medan }),
    periksa: (v) => {
      for (const m of medan) {
        const isi = v?.medan?.[m.id];
        const hasil = m.periksa ? m.periksa(isi) : periksaAngka(isi, m.jawab);
        if (!hasil.benar) return { benar: false, pesan: `${m.label}: ${hasil.pesan}` };
      }
      return { benar: true, pesan: 'Benar semua!' };
    },
    ringkas: (v) => medan.map((m) => `${m.label} ${v?.medan?.[m.id] ?? ''}`).join('; '),
    kunciContoh: { medan: Object.fromEntries(medan.map((m) => [m.id, String(m.jawab)])) },
  };
}

/** Himpunan bilangan, urutan bebas: "semua faktor 24". */
export function lHimpunan({ instruksi, label = 'Jawaban', jawab, nama = 'bilangan', fungsi, mediasi, visual }) {
  return {
    instruksi, fungsi, mediasi, visual,
    buatIsian: () => isianAngka({ label, mode: 'text', placeholder: 'Pisahkan dengan koma' }),
    periksa: (v) => periksaHimpunan(v, jawab, { nama }),
    ringkas: (v) => `${label}: ${v}`,
    kunciContoh: jawab.join(', '),
  };
}

/** Tabel kelipatan (alat psikologis): baris = bilangan, kolom = kelipatan ke-1..kolom. */
export function lTabelKelipatan({ instruksi, bilangan, kolom, label = {}, fungsi, mediasi, visual }) {
  return {
    instruksi, fungsi, mediasi, visual,
    buatIsian: () => isianTabelKelipatan({ bilangan, kolom, label }),
    periksa: (v) => periksaTabelKelipatan(bilangan, v, kolom),
    ringkas: (v) => bilangan.map((n) => `${label[n] || `×${n}`}: ${(v?.[n] || []).join(', ')}`).join('; '),
    kunciContoh: Object.fromEntries(bilangan.map((n) => [n, Array.from({ length: kolom }, (_, i) => String(n * (i + 1)))])),
  };
}

export function lFaktorisasi({ bilangan, instruksi, fungsi = ['analisis_integrasi', 'ketelitian'], mediasi }) {
  const satu = bilangan.length === 1;
  return {
    instruksi: instruksi || (satu ? `Faktorkan ${bilangan[0]} menjadi faktor prima.` : `Faktorkan ${bilangan.join(', ')} menjadi faktor prima.`),
    fungsi,
    mediasi: mediasi || [
      `Bilangan prima terkecil apa yang dapat membagi ${bilangan[0]}?`,
      'Setelah dibagi, apakah hasilnya masih bisa dibagi lagi? Berapa kali kamu membagi dengan 2? Dengan 3?',
      () => pohonFaktor(bilangan[0]),
    ],
    buatIsian: () => isianPangkat({ bilangan }),
    periksa: (v) => {
      for (const n of bilangan) {
        const hasil = periksaFaktorisasi(n, v?.[n]);
        if (!hasil.benar) return satu ? hasil : { ...hasil, pesan: `${n}: ${hasil.pesan}` };
      }
      return { benar: true, pesan: `Benar! ${bilangan.map((n) => `${n} = ${formatFaktorisasi(faktorisasi(n))}`).join('; ')}.` };
    },
    ringkas: (v) => bilangan.map((n) => `${n} = ${formatFaktorisasi(parseFaktorisasi(v?.[n]) || {})}`).join('; '),
    kunciContoh: Object.fromEntries(bilangan.map((n) => [n, Object.fromEntries(Object.entries(faktorisasi(n)).map(([p, e]) => [p, String(e)]))])),
  };
}

export function lWaktu({ instruksi, jawab, fungsi, mediasi, visual }) {
  return {
    instruksi, fungsi, mediasi, visual,
    buatIsian: () => isianWaktu(),
    periksa: (v) => periksaWaktu(v?.waktu, jawab),
    ringkas: (v) => `Pukul ${v?.waktu ?? ''}`,
    kunciContoh: { waktu: jawab },
  };
}

// ---------------------------------------------------------------- refleksi (tanpa benar/salah)

export function lRefleksiCentang({ instruksi, opsi }) {
  return {
    instruksi, fungsi: ['reflektif'], mediasi: [], bebas: true,
    buatIsian: () => centang({ opsi }),
    periksa: (v) => (v?.length ? { benar: true, pesan: 'Terima kasih! Jawabanmu dicatat.' } : { benar: false, pesan: 'Pilih minimal satu.' }),
    ringkas: (v) => v.map((i) => opsi[i]).join('; '),
    kunciContoh: [0],
    labelJawaban: (v) => v.map((i) => opsi[i]),
  };
}

export function lRefleksiTeks({ instruksi, label = 'Tulis di sini (boleh singkat)' }) {
  return {
    instruksi, fungsi: ['reflektif'], mediasi: [], bebas: true,
    buatIsian: () => isianTeks({ label }),
    periksa: () => ({ benar: true, pesan: 'Terima kasih! Refleksimu dicatat.' }),
    ringkas: (v) => v || '(dikosongkan)',
    kunciContoh: '',
    labelJawaban: (v) => v,
  };
}
