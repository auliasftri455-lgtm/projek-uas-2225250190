import { api, jumlahAntrean, kirimAntrean } from '../api.js';
import { atur, pergi } from '../layout.js';
import { baca, bacaSaya, hapus } from '../store.js';
import { FASE, JUMLAH_AKTIVITAS } from '../rmt/aktivitas.js';
import { asistenAktif, bukaPanelAsisten } from '../components/asisten.js';
import { h } from '../ui.js';
import { aktivitasBerikutnya, ringkasProgresRmt } from './belajar.js';

const menu = (href, ikon, judul, keterangan) =>
  h('a', { class: 'kartu kartu-menu', href }, h('span', { class: 'ikon', 'aria-hidden': 'true' }, ikon), h('div', {}, h('h3', {}, judul), h('p', {}, keterangan)));

export function viewBeranda() {
  const saya = baca('saya');
  const keluar = h('button', {
    type: 'button',
    class: 'tombol kecil',
    onclick: async () => {
      await kirimAntrean();
      try {
        await api('/keluar', { method: 'POST' });
      } catch {
        /* tetap keluar di perangkat ini */
      }
      hapus('saya');
      pergi('#/masuk');
    },
  }, 'Keluar');
  atur({ judul: 'Beranda', rute: 'beranda', aksi: keluar });

  const diag = bacaSaya('diagnostik');
  const rmt = ringkasProgresRmt();
  const lanjut = aktivitasBerikutnya();
  const antre = jumlahAntrean();

  // Kartu asisten AI hanya tampil bila server mengaktifkannya (kunci API terpasang).
  const kartuAsisten = h('button', { type: 'button', class: 'kartu kartu-menu kartu-tombol', hidden: true, onclick: () => bukaPanelAsisten({ halaman: 'beranda' }) },
    h('span', { class: 'ikon', 'aria-hidden': 'true' }, '🤖'),
    h('div', {}, h('h3', {}, 'Asisten belajar'), h('p', {}, 'Tanya soal KPK. Asisten menuntunmu berpikir, tidak memberi jawaban.')));
  asistenAktif().then((aktif) => (kartuAsisten.hidden = !aktif));

  let saran = null;
  if (!diag) {
    saran = h('a', { class: 'kartu kartu-menu', href: '#/diagnostik', style: { borderColor: 'var(--primary)' } },
      h('span', { class: 'ikon', 'aria-hidden': 'true' }, '🧭'),
      h('div', {}, h('h3', {}, 'Mulai dari sini: cek kesiapan'), h('p', {}, '9 pertanyaan singkat tentang kelipatan, faktor, dan bilangan prima.')));
  } else if (lanjut && rmt[1] + rmt[2] + rmt[3] > 0) {
    saran = h('div', { class: 'kartu' }, h('p', { class: 'label-fase' }, `Fase ${lanjut.fase} · ${FASE[lanjut.fase].nama}`), h('h3', {}, 'Lanjutkan belajar'), h('p', {}, lanjut.aktivitas.judul), h('a', { class: 'tombol utama', href: `#/belajar/${lanjut.fase}/${lanjut.nomor}` }, 'Lanjutkan →'));
  } else if (diag.saran) {
    saran = h('div', { class: 'kartu' }, h('h3', {}, 'Saran untukmu'), h('p', {}, diag.saran.teks), h('a', { class: 'tombol utama', href: diag.saran.href }, diag.saran.label));
  }

  return h(
    'div',
    {},
    h('h2', {}, `Halo, ${saya.nama}! 👋`),
    h('p', { class: 'muted' }, saya.kelas ? `Kelas ${saya.kelas} · Kode ${saya.kode_siswa}` : ''),
    antre ? h('p', { class: 'status-sinkron' }, `⏳ ${antre} data belum terkirim. Akan dikirim otomatis saat ada internet.`) : null,
    saran,
    menu('#/belajar', '📖', 'Belajar dengan RMT', `Fase 1: ${rmt[1]}/${JUMLAH_AKTIVITAS[1]} · Fase 2: ${rmt[2]}/${JUMLAH_AKTIVITAS[2]} · Fase 3: ${rmt[3]}/${JUMLAH_AKTIVITAS[3]} aktivitas`),
    menu('#/latihan', '🎯', 'Latihan bertingkat', 'Level 1–5, dengan pertanyaan bantuan berpikir.'),
    menu('#/tes', '📝', 'Tes kemampuan', '4 soal cerita, dikerjakan per langkah.'),
    kartuAsisten,
    menu('#/catatan', '📒', 'Catatan', 'Ringkasan cara KPK dan catatanmu.'),
    menu('#/progres', '📊', 'Progresku', 'Bintang latihan dan hasil tes.'),
  );
}
