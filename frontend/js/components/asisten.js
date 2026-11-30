// Asisten belajar AI (mediator RMT). Kunci API ada di server; peramban hanya memanggil /api/asisten.
// Asisten tidak dipasang di layar tes, dan server juga menolaknya selama tes berlangsung.

import { api } from '../api.js';
import { h } from '../ui.js';

let statusAktif = null;

/** Apakah asisten aktif di server (kunci API terpasang). Hasil disimpan selama halaman terbuka. */
export function asistenAktif() {
  if (!statusAktif) {
    statusAktif = api('/asisten/status').then((s) => Boolean(s?.aktif)).catch(() => false);
  }
  return statusAktif;
}

// Percakapan disimpan per konteks (soal/langkah) selama halaman terbuka, tidak di HP atau server.
const percakapan = new Map();
const SAPAAN = 'Hai! Aku asisten belajarmu. Aku tidak akan langsung memberi jawaban, tetapi akan membantumu berpikir. Bagian mana yang membuatmu bingung?';
const SARAN = ['Aku bingung mulai dari mana', 'Apa bedanya KPK dan FPB?', 'Bagaimana cara memeriksa jawabanku?'];

/**
 * Tombol "🤖 Tanya asisten". Tersembunyi sampai status server memastikan asisten aktif.
 * @param {() => {halaman: string, soal?: string, instruksi?: string}} ambilKonteks
 * @param {() => void} [onTanya]  dipanggil setiap kali siswa mengirim pertanyaan (misalnya untuk menghitung bantuan)
 */
export function tombolAsisten(ambilKonteks, onTanya = () => {}) {
  const btn = h('button', { type: 'button', class: 'tombol kecil', hidden: true, onclick: () => bukaPanelAsisten(ambilKonteks(), onTanya) }, '🤖 Tanya asisten');
  asistenAktif().then((aktif) => (btn.hidden = !aktif));
  return btn;
}

export function bukaPanelAsisten(konteks, onTanya = () => {}) {
  const kunci = `${konteks.halaman}|${konteks.soal || ''}|${konteks.instruksi || ''}`;
  if (!percakapan.has(kunci)) percakapan.set(kunci, []);
  const riwayat = percakapan.get(kunci);
  const sebelumnya = document.activeElement;

  const daftar = h('div', { class: 'chat-daftar', 'aria-live': 'polite' });
  const gelembung = (peran, teks, kelasTambahan = '') =>
    h('p', { class: `chat chat-${peran} ${kelasTambahan}`.trim() }, h('span', { class: 'sr-only' }, peran === 'siswa' ? 'Kamu: ' : 'Asisten: '), teks);
  const gambar = () => {
    daftar.replaceChildren(gelembung('asisten', SAPAAN), ...riwayat.map((r) => gelembung(r.peran, r.teks)));
    daftar.scrollTop = daftar.scrollHeight;
  };

  const masukan = h('textarea', { class: 'input', rows: 2, maxlength: 500, placeholder: 'Tulis pertanyaanmu…', 'aria-label': 'Pertanyaan untuk asisten' });
  const kirim = h('button', { type: 'submit', class: 'tombol utama' }, 'Kirim');
  const saran = h('div', { class: 'chip-wadah chat-saran' },
    SARAN.map((s) => h('button', { type: 'button', class: 'chip', onclick: () => { masukan.value = s; masukan.focus(); } }, s)));

  let sedangMenunggu = false;
  const form = h('form', {
    class: 'chat-form',
    onsubmit: async (e) => {
      e.preventDefault();
      const pesan = masukan.value.trim();
      if (!pesan || sedangMenunggu) return;
      sedangMenunggu = true;
      kirim.disabled = true;
      saran.hidden = true;
      masukan.value = '';
      const riwayatKirim = riwayat.slice(-10); // percakapan sebelum pesan ini
      riwayat.push({ peran: 'siswa', teks: pesan });
      gambar();
      const menunggu = gelembung('asisten', 'Sedang berpikir…', 'chat-menunggu');
      daftar.append(menunggu);
      daftar.scrollTop = daftar.scrollHeight;
      onTanya();
      try {
        const r = await api('/asisten/tanya', { method: 'POST', body: { pesan, riwayat: riwayatKirim, konteks } });
        riwayat.push({ peran: 'asisten', teks: r.jawaban });
        gambar();
      } catch (err) {
        riwayat.pop(); // pesan yang gagal tidak masuk riwayat; kembalikan ke kotak isian
        masukan.value = pesan;
        gambar();
        daftar.append(gelembung('asisten', err.status === 0 ? 'Tidak ada internet. Asisten butuh koneksi.' : err.message, 'chat-galat'));
        daftar.scrollTop = daftar.scrollHeight;
      } finally {
        sedangMenunggu = false;
        kirim.disabled = false;
        masukan.focus();
      }
    },
  }, masukan, kirim);

  const tutup = () => {
    panel.remove();
    document.removeEventListener('keydown', esc);
    sebelumnya?.focus?.();
  };
  const esc = (e) => e.key === 'Escape' && tutup();
  const panel = h(
    'div',
    { class: 'panel-catatan', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Asisten belajar', onclick: (e) => e.target === panel && tutup() },
    h('div', { class: 'lembar lembar-chat' },
      h('div', { class: 'kepala-lembar' }, h('h2', { style: { margin: 0 } }, '🤖 Asisten belajar'), h('button', { type: 'button', class: 'tombol kecil', onclick: tutup }, 'Tutup')),
      h('p', { class: 'kecil muted', style: { margin: '0 0 8px' } }, 'Asisten bertanya balik untuk menuntunmu berpikir. Jangan menulis nama lengkap, alamat, atau nomor HP.'),
      daftar,
      riwayat.length ? document.createDocumentFragment() : saran,
      form,
    ),
  );
  document.addEventListener('keydown', esc);
  document.body.append(panel);
  gambar();
  masukan.focus();
}
