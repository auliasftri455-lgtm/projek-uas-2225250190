// Belajar dengan pendekatan RMT (Rigorous Mathematical Thinking).
// #/belajar            → ikhtisar tiga fase
// #/belajar/:fase/:no  → satu aktivitas: pengantar → langkah bermediasi → transendensi
//
// Kriteria Mediated Learning Experience (Feuerstein) yang diwujudkan:
// - intensionalitas & resiprositas: tujuan dinyatakan di awal, siswa harus merespons setiap langkah;
// - makna: "Mengapa ini penting?";
// - transendensi: "Di mana lagi cara berpikir ini berguna?";
// - perasaan kompeten: umpan balik pada proses ("kamu menemukannya sendiri").

import { catatLog } from '../api.js';
import { centang } from '../components/isian.js';
import { chipFungsi } from '../components/komponen.js';
import { mainkanLangkah } from '../components/pemutar.js';
import { LEVEL } from '../latihan-gen.js';
import { atur, pergi } from '../layout.js';
import { FASE, JUMLAH_AKTIVITAS, aktivitasFase, cariAktivitas } from '../rmt/aktivitas.js';
import { bacaSaya, tulisSaya } from '../store.js';
import { h, tombol } from '../ui.js';

const progres = () => bacaSaya('rmt', {});

/** Aktivitas pertama yang belum selesai (urut fase), untuk tombol "Lanjutkan". */
export function aktivitasBerikutnya() {
  const p = progres();
  for (const f of [1, 2, 3]) {
    const daftar = aktivitasFase(f);
    const i = daftar.findIndex((a) => !p[a.id]?.selesai);
    if (i >= 0) return { fase: f, nomor: i + 1, aktivitas: daftar[i] };
  }
  return null;
}

export function ringkasProgresRmt() {
  const p = progres();
  return Object.fromEntries([1, 2, 3].map((f) => [f, aktivitasFase(f).filter((a) => p[a.id]?.selesai).length]));
}

export function viewBelajar(fase, nomor) {
  if (fase && nomor) return viewAktivitas(Number(fase), Number(nomor));
  atur({ judul: 'Belajar (RMT)', rute: 'belajar', kembali: '#/beranda' });
  const p = progres();
  const latihan = bacaSaya('latihan', {});
  const lanjut = aktivitasBerikutnya();
  const levelSelesai = Object.keys(LEVEL).filter((l) => latihan[l]?.selesai).length;

  const kartuFase = (f) => {
    const daftar = aktivitasFase(f);
    const selesai = daftar.filter((a) => p[a.id]?.selesai).length;
    return h('section', { class: 'kartu' },
      h('p', { class: 'label-fase' }, `Fase ${f} · ${FASE[f].nama}`),
      h('h2', {}, FASE[f].ringkas),
      h('p', { class: 'muted kecil' }, FASE[f].ajakan),
      h('ol', { class: 'daftar-aktivitas' },
        daftar.map((a, i) =>
          h('li', {},
            h('a', { href: `#/belajar/${f}/${i + 1}` },
              h('span', { class: 'status-aktivitas', 'aria-label': p[a.id]?.selesai ? 'selesai' : 'belum' }, p[a.id]?.selesai ? '✓' : String(i + 1)),
              h('span', {}, a.judul)),
          ),
        ),
        f === 3
          ? h('li', {}, h('a', { href: '#/latihan' },
              h('span', { class: 'status-aktivitas', 'aria-label': levelSelesai === 5 ? 'selesai' : 'belum' }, levelSelesai === 5 ? '✓' : '🎯'),
              h('span', {}, `Latihan bertingkat level 1–5 (${levelSelesai}/5 level selesai)`)))
          : null,
      ),
      h('p', { class: 'kecil muted', style: { margin: 0 } }, `${selesai} dari ${JUMLAH_AKTIVITAS[f]} aktivitas selesai`),
    );
  };

  return h('div', {},
    h('div', { class: 'kartu' },
      h('h2', {}, 'Belajar KPK dengan RMT'),
      h('p', {}, 'RMT (Rigorous Mathematical Thinking) mengajakmu berpikir teliti dalam tiga fase: mengasah cara berpikir, menemukan konsep KPK sendiri, lalu melatih dan menerapkannya.'),
      h('p', { class: 'kecil muted' }, 'Jika bingung, ketuk "🤔 Bantu aku berpikir". Kamu akan mendapat pertanyaan yang menuntunmu, bukan jawabannya.'),
      lanjut ? h('a', { class: 'tombol utama penuh', href: `#/belajar/${lanjut.fase}/${lanjut.nomor}` }, `Lanjutkan: ${lanjut.aktivitas.judul} →`) : h('p', {}, h('strong', {}, '🎉 Semua aktivitas sudah selesai.')),
    ),
    [1, 2, 3].map(kartuFase),
  );
}

function viewAktivitas(fase, nomor) {
  const akt = cariAktivitas(fase, nomor);
  if (!akt) {
    pergi('#/belajar');
    return h('div');
  }
  atur({ judul: `Fase ${fase}: ${FASE[fase].ringkas}`, kembali: '#/belajar', nav: false });
  const wadah = h('div');
  const langkah = akt.langkah();

  // 1) Pengantar: intensionalitas (tujuan) dan makna
  wadah.append(
    h('div', { class: 'kartu' },
      h('p', { class: 'label-fase' }, `Fase ${fase} · ${FASE[fase].nama}`),
      h('h2', {}, akt.judul),
      h('h3', {}, '🎯 Tujuan'),
      h('p', {}, akt.tujuan),
      h('h3', {}, '💡 Mengapa penting?'),
      h('p', {}, akt.makna),
      h('h3', {}, '🧰 Alat berpikir'),
      h('p', {}, akt.alat),
      chipFungsi(akt.fungsi),
      h('p', { class: 'kecil muted' }, `${langkah.length} langkah · tanpa batas waktu`),
      tombol('Mulai →', mulai, { varian: 'utama penuh' }),
    ),
  );

  function mulai() {
    mainkanLangkah({
      wadah,
      langkah,
      kartu: akt.kartu,
      posisi: (l) => [akt.judul, `Langkah ${l + 1} dari ${langkah.length}`, l / langkah.length],
      asal: 'rmt',
      dataLog: { fase, aktivitas: akt.id },
      onSelesai: penutup,
    });
  }

  // 2) Penutup: perasaan kompeten + transendensi
  function penutup({ mediasi, salah, selesai }) {
    const p = progres();
    p[akt.id] = { selesai: true, mediasi: Math.min(mediasi, p[akt.id]?.mediasi ?? Infinity) };
    tulisSaya('rmt', p);
    catatLog('rmt', { fase, aktivitas: akt.id, mediasi, salah });

    // Refleksi tertulis pada aktivitas refleksi dikirim apa adanya (data kualitatif penelitian).
    const jawabRefleksi = selesai.filter((x) => x.langkah.labelJawaban).map((x) => ({ pertanyaan: x.langkah.instruksi, jawaban: x.langkah.labelJawaban(x.nilai) }));
    if (jawabRefleksi.length) catatLog('refleksi', { aktivitas: akt.id, jenis: 'refleksi', jawaban: jawabRefleksi });

    const trans = akt.transendensi ? centang({ opsi: akt.transendensi.opsi }) : null;
    const berikut = cariAktivitas(fase, nomor + 1);
    const tujuanBerikut = berikut ? `#/belajar/${fase}/${nomor + 1}` : fase < 3 ? `#/belajar/${fase + 1}/1` : '#/latihan';
    const labelBerikut = berikut ? `Berikutnya: ${berikut.judul} →` : fase < 3 ? `Lanjut ke Fase ${fase + 1} →` : 'Ke latihan bertingkat →';

    const simpanTransendensi = () => {
      if (!trans) return;
      const pilih = trans.nilai();
      if (pilih.length) {
        catatLog('refleksi', { aktivitas: akt.id, jenis: 'transendensi', pertanyaan: akt.transendensi.pertanyaan, jawaban: pilih.map((i) => akt.transendensi.opsi[i]) });
      }
    };

    wadah.replaceChildren(
      h('div', { class: 'kartu tengah' },
        h('p', { style: { fontSize: '2.2rem', margin: 0 }, 'aria-hidden': 'true' }, '🌟'),
        h('h2', {}, fase === 2 ? 'Kamu menemukannya sendiri!' : 'Aktivitas selesai!'),
        h('p', { class: 'muted' }, mediasi === 0 ? 'Semua langkah kamu selesaikan tanpa bantuan.' : `Kamu memakai ${mediasi} pertanyaan bantuan untuk berpikir. Itu bagian dari belajar.`),
      ),
      h('div', { class: 'kartu' }, h('h3', {}, 'Cara berpikir yang kamu latih'), chipFungsi(akt.fungsi)),
      trans
        ? h('div', { class: 'kartu' }, h('h3', {}, `🌉 ${akt.transendensi.pertanyaan}`), h('p', { class: 'kecil muted' }, 'Boleh pilih lebih dari satu, atau lewati.'), trans.el)
        : document.createDocumentFragment(),
      h('div', { class: 'baris-tombol' },
        tombol('Daftar aktivitas', () => { simpanTransendensi(); pergi('#/belajar'); }),
        tombol(labelBerikut, () => { simpanTransendensi(); pergi(tujuanBerikut); }, { varian: 'utama' }),
      ),
    );
    window.scrollTo(0, 0);
  }

  return wadah;
}

