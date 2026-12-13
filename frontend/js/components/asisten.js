// Asisten belajar AI: pembimbing proses berpikir (RMT + cognitive load + Mathematical Literacy).
// Kunci API ada di server; peramban hanya memanggil /api/asisten.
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

// Jenis kesulitan yang dipilih siswa. Server memetakannya ke tahap Mathematical Literacy, jenis beban
// kognitif, dan strategi bimbingan (backend/app/core/asisten.py).
export const KESULITAN = [
  { id: 'memahami_soal', label: 'Aku tidak paham maksud soalnya' },
  { id: 'memilih_strategi', label: 'Aku tidak tahu harus pakai cara apa' },
  { id: 'prosedur', label: 'Aku bingung di tengah perhitungan' },
  { id: 'memeriksa', label: 'Aku sudah dapat jawaban, mau memeriksa' },
];

// Percakapan disimpan per konteks (soal/langkah) selama halaman terbuka, tidak di HP atau server.
const percakapan = new Map();
const SAPAAN = 'Hai! Aku pembimbing belajarmu. Aku tidak akan langsung memberi jawaban, tetapi akan menuntunmu berpikir langkah demi langkah. Pilih dulu bagian mana yang sulit, lalu tulis pertanyaanmu.';

/**
 * Tombol "🤖 Tanya asisten". Tersembunyi sampai status server memastikan asisten aktif.
 * @param {() => object} ambilKonteks  konteks saat tombol diketuk (halaman, soal, instruksi, fase, fungsi, salah, …)
 * @param {() => void} [onTanya]       dipanggil setiap kali siswa mengirim pertanyaan
 */
export function tombolAsisten(ambilKonteks, onTanya = () => {}) {
  const btn = h('button', { type: 'button', class: 'tombol kecil', hidden: true, onclick: () => bukaPanelAsisten(ambilKonteks(), onTanya) }, '🤖 Tanya asisten');
  asistenAktif().then((aktif) => (btn.hidden = !aktif));
  return btn;
}

function keteranganBimbingan(b) {
  if (!b) return null;
  const tahap = b.tahap_ml && b.tahap_ml !== 'Belum diketahui' ? `Tahap: ${b.tahap_ml} · ` : '';
  return `🧭 ${tahap}bantuan ${b.tingkat} dari 3`;
}

export function bukaPanelAsisten(konteks, onTanya = () => {}) {
  const kunci = `${konteks.halaman}|${konteks.soal || ''}|${konteks.instruksi || ''}`;
  if (!percakapan.has(kunci)) percakapan.set(kunci, { riwayat: [], kesulitan: '' });
  const sesi = percakapan.get(kunci);
  const sebelumnya = document.activeElement;

  const daftar = h('div', { class: 'chat-daftar', 'aria-live': 'polite' });
  let pilihanKesulitan = null;
  const gelembung = (peran, teks, kelasTambahan = '', keterangan = null) =>
    h('div', { class: `chat chat-${peran} ${kelasTambahan}`.trim() },
      h('span', { class: 'sr-only' }, peran === 'siswa' ? 'Kamu: ' : 'Asisten: '),
      teks,
      keterangan ? h('span', { class: 'chat-keterangan' }, keterangan) : null,
    );
  const gambar = () => {
    // Setelah percakapan dimulai, pilihan kesulitan menyusut ke satu baris agar ruang percakapan lega (beban ekstrinsik).
    pilihanKesulitan?.classList.toggle('ringkas', sesi.riwayat.length > 0);
    daftar.replaceChildren(
      gelembung('asisten', SAPAAN),
      ...sesi.riwayat.map((r) => gelembung(r.peran, r.teks, '', r.peran === 'asisten' ? keteranganBimbingan(r.bimbingan) : null)),
    );
    daftar.scrollTop = daftar.scrollHeight;
  };

  const masukan = h('textarea', { class: 'input', rows: 2, maxlength: 500, placeholder: 'Tulis pertanyaanmu…', 'aria-label': 'Pertanyaan untuk asisten' });
  const kirim = h('button', { type: 'submit', class: 'tombol utama' }, 'Kirim');

  // Pilihan jenis kesulitan: tetap aktif sepanjang percakapan sampai siswa memilih yang lain.
  const chip = KESULITAN.map((k) =>
    h('button', {
      type: 'button',
      class: 'chip',
      'aria-pressed': String(sesi.kesulitan === k.id),
      onclick: () => {
        sesi.kesulitan = sesi.kesulitan === k.id ? '' : k.id;
        chip.forEach((c, i) => c.setAttribute('aria-pressed', String(KESULITAN[i].id === sesi.kesulitan)));
        if (sesi.kesulitan && !masukan.value.trim()) masukan.value = k.label;
        masukan.focus();
      },
    }, k.label),
  );
  pilihanKesulitan = h('div', { class: 'chat-kesulitan' },
    h('p', { class: 'kecil muted', style: { margin: '0 0 4px' } }, 'Bagian mana yang sulit?'),
    h('div', { class: 'chip-wadah chat-saran', role: 'group', 'aria-label': 'Jenis kesulitan' }, chip),
  );

  let sedangMenunggu = false;
  const form = h('form', {
    class: 'chat-form',
    onsubmit: async (e) => {
      e.preventDefault();
      const pesan = masukan.value.trim();
      if (!pesan || sedangMenunggu) return;
      sedangMenunggu = true;
      kirim.disabled = true;
      masukan.value = '';
      const riwayatKirim = sesi.riwayat.slice(-10).map(({ peran, teks }) => ({ peran, teks })); // sebelum pesan ini
      sesi.riwayat.push({ peran: 'siswa', teks: pesan });
      gambar();
      const menunggu = gelembung('asisten', 'Sedang berpikir…', 'chat-menunggu');
      daftar.append(menunggu);
      daftar.scrollTop = daftar.scrollHeight;
      onTanya();
      try {
        const r = await api('/asisten/tanya', { method: 'POST', body: { pesan, riwayat: riwayatKirim, konteks: { ...konteks, kesulitan: sesi.kesulitan } } });
        sesi.riwayat.push({ peran: 'asisten', teks: r.jawaban, bimbingan: r.bimbingan });
        gambar();
      } catch (err) {
        sesi.riwayat.pop(); // pesan yang gagal tidak masuk riwayat; kembalikan ke kotak isian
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
      h('p', { class: 'kecil muted', style: { margin: '0 0 8px' } }, 'Asisten menuntunmu berpikir, tidak memberi jawaban. Jangan menulis nama lengkap, alamat, atau nomor HP.'),
      daftar,
      pilihanKesulitan,
      form,
    ),
  );
  document.addEventListener('keydown', esc);
  document.body.append(panel);
  gambar();
  masukan.focus();
}
