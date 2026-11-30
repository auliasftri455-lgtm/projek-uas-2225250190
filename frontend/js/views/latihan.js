// Latihan bertingkat — Fase 3 RMT (praktik konstruksi kognitif konseptual).
// Satu langkah per layar, umpan balik langsung, mediasi bertahap, bintang. Tanpa batas waktu dan "nyawa".

import { ambilDenganCadangan, catatLog } from '../api.js';
import { centang } from '../components/isian.js';
import { ringkasanLangkah, skalaBeban } from '../components/komponen.js';
import { mainkanLangkah } from '../components/pemutar.js';
import { LEVEL, SOAL_PER_LEVEL, buatSoalLevel, hitungBintang } from '../latihan-gen.js';
import { atur, pergi } from '../layout.js';
import { bacaSaya, tulisSaya } from '../store.js';
import { bintangTeks, h, tombol } from '../ui.js';

const OPSI_REFLEKSI = ['Daftar kelipatan / tabel', 'Pohon faktor', 'Diagram Venn', 'Pertanyaan "Bantu aku berpikir"', 'Catatan', 'Aku bisa sendiri'];

function levelDisarankan() {
  // Level pertama yang belum diselesaikan.
  const progres = bacaSaya('latihan', {});
  for (let l = 1; l <= 5; l++) if (!progres[l]?.selesai) return l;
  return 5;
}

export function viewLatihan() {
  atur({ judul: 'Latihan', rute: 'latihan', kembali: '#/beranda' });
  const progres = bacaSaya('latihan', {});
  const saran = levelDisarankan();
  return h(
    'div',
    {},
    h('p', { class: 'label-fase' }, 'Fase 3 RMT · Praktik konstruksi kognitif konseptual'),
    h('p', { class: 'muted' }, `Setiap level berisi ${SOAL_PER_LEVEL} soal. Bintang: ★★★ tanpa bantuan, ★★ dengan 1 bantuan, ★ dengan 2 bantuan atau lebih. Tidak ada batas waktu.`),
    Object.entries(LEVEL).map(([l, info]) => {
      const p = progres[l];
      const rata = p ? Math.round(p.bintang / SOAL_PER_LEVEL) : 0;
      return h(
        'a',
        { class: 'kartu kartu-menu', href: `#/latihan/${l}`, style: Number(l) === saran ? { borderColor: 'var(--primary)' } : {} },
        h('span', { class: 'ikon angka', 'aria-hidden': 'true' }, l),
        h('div', {},
          h('h3', {}, `Level ${l}: ${info.judul}`),
          h('p', {}, info.keterangan),
          p ? h('p', {}, h('span', { class: 'bintang', 'aria-label': `${rata} dari 3 bintang` }, bintangTeks(rata)), ` · terbaik ${p.bintang}/${SOAL_PER_LEVEL * 3}`) : null,
          Number(l) === saran ? h('p', { style: { color: 'var(--primary)', fontWeight: 700 } }, 'Disarankan untukmu') : null,
        ),
      );
    }),
  );
}

export async function viewLatihanLevel(levelStr) {
  const level = Number(levelStr);
  atur({ judul: `Latihan Level ${level}`, kembali: '#/latihan', nav: false });
  const bank = level >= 4 ? await ambilDenganCadangan('/soal/latihan') : null;
  const daftarSoal = buatSoalLevel(level, bank);
  if (!daftarSoal.length) return h('p', {}, 'Soal untuk level ini belum tersedia. Periksa koneksi internet lalu coba lagi.');
  const bintang = [];
  const wadah = h('div');
  let s = 0;

  function mainkanSoal() {
    const soal = daftarSoal[s];
    mainkanLangkah({
      wadah,
      langkah: soal.langkah,
      kartu: { judul: 'Soal', teks: soal.teks, sorotan: soal.sorotan },
      posisi: (l) => [`Soal ${s + 1} dari ${daftarSoal.length}`, `Langkah ${l + 1} dari ${soal.langkah.length}`, (s + l / soal.langkah.length) / daftarSoal.length],
      asal: 'latihan',
      dataLog: { level, soal: s + 1 },
      onSelesai: soalSelesai,
    });
  }

  function soalSelesai({ mediasi, salah, selesai }) {
    const b = hitungBintang(mediasi);
    bintang.push(b);
    catatLog('latihan', { level, soal: s + 1, bintang: b, mediasi, salah });
    s += 1;
    wadah.replaceChildren(
      h('div', { class: 'kartu tengah' },
        h('p', { style: { fontSize: '2.2rem', margin: 0 }, class: 'bintang', 'aria-label': `${b} bintang` }, bintangTeks(b)),
        h('h2', {}, b === 3 ? 'Hebat, tanpa bantuan!' : 'Soal selesai!'),
        b < 3 ? h('p', { class: 'muted' }, 'Pertanyaan bantuan menuntunmu berpikir. Coba soal berikutnya dengan lebih sedikit bantuan.') : null,
      ),
      ringkasanLangkah(selesai.map((x) => ({ ok: true, teks: x.langkah.ringkas(x.nilai) })), 'Langkahmu'),
      s < daftarSoal.length ? tombol('Soal berikutnya →', mainkanSoal, { varian: 'utama penuh' }) : tombol('Lihat hasil level →', levelSelesai, { varian: 'utama penuh' }),
    );
    window.scrollTo(0, 0);
  }

  function levelSelesai() {
    const total = bintang.reduce((a, b) => a + b, 0);
    const progres = bacaSaya('latihan', {});
    if (!progres[level] || total > progres[level].bintang) progres[level] = { bintang: total, selesai: true };
    tulisSaya('latihan', progres);
    const refleksi = centang({ opsi: OPSI_REFLEKSI });
    const terima = h('p', { class: 'kecil muted', 'aria-live': 'polite' });
    const simpanRefleksi = () => {
      const pilih = refleksi.nilai();
      if (pilih.length) catatLog('refleksi', { aktivitas: `latihan-${level}`, jenis: 'refleksi', pertanyaan: 'Apa yang paling membantumu di level ini?', jawaban: pilih.map((i) => OPSI_REFLEKSI[i]) });
    };
    const [labelLanjut, tujuanLanjut] = level < 5 ? [`Level ${level + 1} →`, `#/latihan/${level + 1}`] : ['Refleksi akhir →', '#/belajar/3/3'];
    wadah.replaceChildren(
      h('div', { class: 'kartu tengah' },
        h('h2', {}, `Level ${level} selesai!`),
        h('p', { class: 'bintang', style: { fontSize: '1.6rem' } }, `★ ${total} / ${daftarSoal.length * 3}`),
      ),
      h('div', { class: 'kartu' }, h('h3', {}, '🪞 Apa yang paling membantumu di level ini?'), h('p', { class: 'kecil muted' }, 'Boleh pilih lebih dari satu.'), refleksi.el),
      skalaBeban((nilai) => {
        catatLog('beban', { asal: 'latihan', level, nilai });
        terima.textContent = 'Terima kasih!';
      }),
      terima,
      h('div', { class: 'baris-tombol' },
        tombol('Ulangi level', () => { simpanRefleksi(); pergi(`#/latihan/${level}`); }),
        tombol(labelLanjut, () => { simpanRefleksi(); pergi(tujuanLanjut); }, { varian: 'utama' }),
      ),
    );
    window.scrollTo(0, 0);
  }

  mainkanSoal();
  return wadah;
}
