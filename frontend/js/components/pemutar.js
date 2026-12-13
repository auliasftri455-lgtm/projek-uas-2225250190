// Pemutar langkah: satu langkah per layar (CLT: segmentasi) dengan mediasi bertahap (RMT/MLE).
// Dipakai oleh aktivitas RMT (views/belajar.js) dan latihan (views/latihan.js).

import { catatLog } from '../api.js';
import { namaFungsi } from '../rmt/fungsi.js';
import { bacaSaya, tulisSaya } from '../store.js';
import { h, tombol } from '../ui.js';
import { tombolAsisten } from './asisten.js';
import { bukaPanelCatatan } from './catatan.js';
import { chipFungsi, kartuSoal, pitaUmpanBalik, posisiLangkah, ringkasanLangkah, tombolMediasi } from './komponen.js';

/** Menambah hitungan fungsi kognitif yang berhasil dilatih (ditampilkan di Progres). */
function catatFungsi(ids = []) {
  const hitung = bacaSaya('fungsi_latih', {});
  for (const id of ids) hitung[id] = (hitung[id] || 0) + 1;
  tulisSaya('fungsi_latih', hitung);
}

/**
 * @param {object} o
 * @param {HTMLElement} o.wadah
 * @param {Array} o.langkah            daftar langkah (lihat rmt/langkah.js)
 * @param {object} [o.kartu]           { judul, teks, sorotan } — situasi yang selalu terlihat
 * @param {(l:number)=>[string,string,number]} o.posisi
 * @param {string} o.asal              'rmt' | 'latihan' (untuk log)
 * @param {object} [o.dataLog]         data tambahan untuk log mediasi
 * @param {(hasil)=>void} o.onSelesai  hasil = { mediasi, salah, selesai: [{ langkah, nilai }] }
 */
export function mainkanLangkah({ wadah, langkah, kartu, posisi, asal, dataLog = {}, onSelesai }) {
  const selesai = [];
  let mediasi = 0;
  let salah = 0;
  let l = 0;

  function layar() {
    const lk = langkah[l];
    const isian = lk.buatIsian();
    const pita = pitaUmpanBalik();
    const med = tombolMediasi(lk.mediasi || [], (ke) => {
      mediasi += 1;
      // jenis log 'petunjuk' = pertanyaan mediasi (nama lama dipertahankan agar data konsisten)
      catatLog('petunjuk', { asal, ...dataLog, langkah: l + 1, ke });
    });
    let sudahBenar = false;
    let salahLangkah = 0; // percobaan salah di langkah ini (sinyal tingkat bantuan asisten AI)
    const terakhir = l === langkah.length - 1;
    const aksi = tombol(lk.bebas ? 'Simpan' : 'Periksa', () => {
      if (sudahBenar) {
        selesai.push({ langkah: lk, nilai: isian.nilai() });
        l += 1;
        return l < langkah.length ? layar() : onSelesai({ mediasi, salah, selesai });
      }
      const hasil = lk.periksa(isian.nilai());
      pita.tampil(hasil);
      if (hasil.benar) {
        sudahBenar = true;
        catatFungsi(lk.fungsi);
        aksi.textContent = terakhir ? 'Selesai →' : 'Lanjut →';
        isian.el.querySelectorAll('input, select, textarea, button').forEach((x) => (x.disabled = true));
      } else {
        salah += 1;
        salahLangkah += 1;
      }
    }, { varian: 'utama penuh' });

    const [kiri, kanan, rasio] = posisi(l);
    wadah.replaceChildren(
      ...posisiLangkah(kiri, kanan, rasio),
      kartu ? kartuSoal(kartu) : document.createDocumentFragment(),
      ringkasanLangkah(selesai.map((x) => ({ ok: true, teks: x.langkah.ringkas(x.nilai) }))),
      h('p', { class: 'instruksi' }, lk.instruksi),
      chipFungsi(lk.fungsi),
      lk.visual ? lk.visual() : document.createDocumentFragment(),
      isian.el,
      med.daftar,
      pita.el,
      h('div', { class: 'baris-tombol' },
        med.tombol,
        tombol('📒 Catatan', () => bukaPanelCatatan(asal), { varian: 'kecil' }),
        // Setiap pertanyaan ke asisten AI dihitung sebagai satu bantuan mediasi (mempengaruhi bintang).
        tombolAsisten(() => ({
          halaman: asal,
          soal: kartu?.teks || '',
          instruksi: lk.instruksi,
          fase: dataLog.fase ?? (asal === 'latihan' ? 3 : null),
          aktivitas: String(dataLog.aktivitas ?? (dataLog.level ? `latihan-level-${dataLog.level}` : '')),
          fungsi: (lk.fungsi || []).map(namaFungsi).slice(0, 6),
          langkah_ke: l + 1,
          langkah_total: langkah.length,
          salah: salahLangkah,
          mediasi: med.terpakai,
        }), () => (mediasi += 1)),
      ),
      h('div', { style: { marginTop: '16px' } }, aksi),
    );
    window.scrollTo(0, 0);
    isian.el.querySelector('input, select, textarea')?.focus({ preventScroll: true });
  }

  layar();
}
