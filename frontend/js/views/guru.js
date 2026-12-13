// Dasbor guru: kelas, hasil per indikator, penilaian penjelasan teks, ekspor CSV.

import { api } from '../api.js';
import { atur, pergi } from '../layout.js';
import { JUMLAH_AKTIVITAS } from '../rmt/aktivitas.js';
import { baca, hapus } from '../store.js';
import { buatId, h, pesanGalat, tombol } from '../ui.js';

const SINGKAT = { MR: 'MR', FS: 'FS', EM: 'EM', IE: 'IE' };

function tombolKeluar() {
  return tombol('Keluar', async () => {
    try {
      await api('/keluar', { method: 'POST' });
    } catch {
      /* tetap keluar */
    }
    hapus('saya');
    pergi('#/masuk');
  }, { varian: 'kecil' });
}

export async function viewGuru() {
  const saya = baca('saya');
  atur({ judul: 'Dasbor guru', nav: false, aksi: tombolKeluar() });
  const daftar = await api('/guru/kelas');
  const id = buatId('kelas');
  const nama = h('input', { id, class: 'input', maxlength: 80, placeholder: 'Contoh: VII A', required: true });
  const galat = h('div');
  const form = h('form', {
    class: 'kartu',
    onsubmit: async (e) => {
      e.preventDefault();
      try {
        const k = await api('/guru/kelas', { method: 'POST', body: { nama: nama.value } });
        pergi(`#/guru/kelas/${k.id}`);
      } catch (err) {
        galat.replaceChildren(pesanGalat(err.message));
      }
    },
  },
  h('h2', {}, 'Buat kelas baru'),
  h('label', { class: 'medan', for: id }, h('span', {}, 'Nama kelas'), nama),
  galat,
  h('button', { type: 'submit', class: 'tombol utama' }, 'Buat kelas'));

  return h('div', {},
    h('p', { class: 'muted' }, `Masuk sebagai ${saya.nama}`),
    daftar.length
      ? daftar.map((k) =>
          h('a', { class: 'kartu kartu-menu', href: `#/guru/kelas/${k.id}` },
            h('span', { class: 'ikon', 'aria-hidden': 'true' }, '🏫'),
            h('div', {}, h('h3', {}, k.nama), h('p', {}, `Kode kelas: ${k.kode} · ${k.jumlah_siswa} siswa`)),
          ))
      : h('p', {}, 'Belum ada kelas. Buat kelas, lalu bagikan kodenya ke siswa.'),
    form,
  );
}

export async function viewGuruKelas(idKelas) {
  atur({ judul: 'Kelas', kembali: '#/guru', nav: false, aksi: tombolKeluar() });
  const data = await api(`/guru/kelas/${idKelas}/hasil`);
  atur({ judul: data.kelas.nama, kembali: '#/guru', nav: false, aksi: tombolKeluar() });

  const isi = h('div');
  const tab = {};
  const pilih = async (nama) => {
    Object.entries(tab).forEach(([k, b]) => b.setAttribute('aria-selected', String(k === nama)));
    isi.replaceChildren(h('p', { class: 'muted' }, 'Memuat…'));
    try {
      const tampil = { hasil: () => tabelHasil(data), rmt: () => tabelRmt(data), nilai: () => antreanPenilaian(idKelas), refleksi: () => daftarRefleksi(idKelas) };
      isi.replaceChildren(await tampil[nama]());
    } catch (e) {
      isi.replaceChildren(pesanGalat(e.message));
    }
  };
  tab.hasil = h('button', { type: 'button', role: 'tab', onclick: () => pilih('hasil') }, 'Hasil');
  tab.rmt = h('button', { type: 'button', role: 'tab', onclick: () => pilih('rmt') }, 'RMT');
  tab.nilai = h('button', { type: 'button', role: 'tab', onclick: () => pilih('nilai') }, 'Penilaian');
  tab.refleksi = h('button', { type: 'button', role: 'tab', onclick: () => pilih('refleksi') }, 'Refleksi');
  pilih('hasil');

  return h('div', {},
    h('div', { class: 'kartu tengah' },
      h('p', { class: 'muted', style: { margin: 0 } }, 'Kode kelas untuk siswa'),
      h('p', { class: 'kode-kelas', style: { margin: 0 } }, data.kelas.kode),
      h('p', { class: 'kecil muted' }, 'Siswa masuk dengan kode ini dan nama panggilan mereka.'),
    ),
    h('div', { class: 'tab tab-banyak', role: 'tablist' }, tab.hasil, tab.rmt, tab.nilai, tab.refleksi),
    isi,
    h('a', { class: 'tombol penuh', href: `/api/guru/kelas/${idKelas}/ekspor.csv`, download: '' }, '⬇ Unduh CSV untuk penelitian'),
    h('p', { class: 'kecil muted' }, 'CSV berisi kode siswa (tanpa nama), skor per indikator, total, waktu pengerjaan, jumlah pertanyaan mediasi, jumlah membuka catatan, serta kemajuan RMT (aktivitas per fase, soal latihan, refleksi) sampai tes dikumpulkan.'),
  );
}

function tabelHasil(data) {
  const baris = [];
  for (const s of data.siswa) {
    if (!s.sesi.length) {
      baris.push(h('tr', {}, h('td', {}, s.kode_siswa), h('td', {}, s.nama), h('td', { colspan: 7, class: 'muted' }, 'belum ada tes')));
      continue;
    }
    for (const r of s.sesi) {
      baris.push(h('tr', {},
        h('td', {}, s.kode_siswa),
        h('td', {}, s.nama),
        h('td', {}, r.jenis === 'pre' ? 'Pre' : 'Post'),
        Object.keys(SINGKAT).map((k) => h('td', { class: 'angka' }, String(r.skor[k]))),
        h('td', { class: 'angka' }, h('strong', {}, String(r.total))),
        h('td', { class: 'angka' }, r.menunggu_guru ? `⏳ ${r.menunggu_guru}` : '✓'),
      ));
    }
  }
  return h('div', {},
    h('div', { class: 'kartu tabel-wadah' },
      h('table', {},
        h('thead', {}, h('tr', {},
          h('th', {}, 'Kode'), h('th', {}, 'Nama'), h('th', {}, 'Tes'),
          Object.keys(SINGKAT).map((k) => h('th', { class: 'angka', title: data.indikator[k] }, k)),
          h('th', { class: 'angka' }, 'Total'), h('th', { class: 'angka' }, 'Dinilai'),
        )),
        h('tbody', {}, baris.length ? baris : h('tr', {}, h('td', { colspan: 9, class: 'muted' }, 'Belum ada siswa.'))),
      ),
    ),
    h('p', { class: 'kecil muted' }, Object.entries(data.indikator).map(([k, v]) => `${k} = ${v}`).join(' · ') + '. Skor maksimum tiap indikator 6, total 24.'),
  );
}

const SINGKAT_KESULITAN = { memahami_soal: 'soal', memilih_strategi: 'cara', prosedur: 'hitung', memeriksa: 'cek', lainnya: 'lain' };

/** {memahami_soal: 2, prosedur: 1, ...} -> "soal 2 · hitung 1" */
function ringkasKesulitan(k = {}) {
  const isi = Object.entries(k).filter(([, n]) => n > 0).map(([id, n]) => `${SINGKAT_KESULITAN[id] || id} ${n}`);
  return isi.length ? isi.join(' · ') : '–';
}

function tabelRmt(data) {
  const sel = (n, maks) => h('td', { class: 'angka' }, maks ? `${n}/${maks}` : String(n));
  return h('div', {},
    h('div', { class: 'kartu tabel-wadah' },
      h('table', {},
        h('thead', {}, h('tr', {},
          h('th', {}, 'Kode'), h('th', {}, 'Nama'),
          h('th', { class: 'angka', title: 'Fase 1: Pengembangan kognitif' }, 'Fase 1'),
          h('th', { class: 'angka', title: 'Fase 2: Pengembangan konten sebagai proses' }, 'Fase 2'),
          h('th', { class: 'angka', title: 'Fase 3: Praktik konstruksi kognitif konseptual' }, 'Fase 3'),
          h('th', { class: 'angka' }, 'Soal latihan'), h('th', { class: 'angka' }, 'Refleksi'), h('th', { class: 'angka' }, 'Tanya AI'), h('th', {}, 'Kesulitan ke AI'),
        )),
        h('tbody', {}, data.siswa.length
          ? data.siswa.map((s) => h('tr', {},
              h('td', {}, s.kode_siswa), h('td', {}, s.nama),
              sel(s.rmt.fase1, JUMLAH_AKTIVITAS[1]), sel(s.rmt.fase2, JUMLAH_AKTIVITAS[2]), sel(s.rmt.fase3, JUMLAH_AKTIVITAS[3]),
              sel(s.rmt.latihan), sel(s.rmt.refleksi), sel(s.rmt.asisten ?? 0), h('td', { class: 'kecil' }, ringkasKesulitan(s.rmt.kesulitan_ai))))
          : h('tr', {}, h('td', { colspan: 9, class: 'muted' }, 'Belum ada siswa.'))),
      ),
    ),
    h('p', { class: 'kecil muted' }, 'Fase = banyak aktivitas RMT yang sudah diselesaikan. Soal latihan = soal Fase 3 yang diselesaikan. Refleksi = jawaban refleksi dan transendensi yang diisi. Tanya AI = banyak pertanyaan ke asisten belajar. Kesulitan ke AI: soal = memahami soal, cara = memilih cara, hitung = di tengah perhitungan, cek = memeriksa jawaban.'),
  );
}

async function daftarRefleksi(idKelas) {
  const daftar = await api(`/guru/kelas/${idKelas}/refleksi`);
  if (!daftar.length) return h('p', { class: 'muted' }, 'Belum ada refleksi dari siswa.');
  const tulis = (j) =>
    Array.isArray(j)
      ? h('ul', {}, j.map((x) => h('li', {}, typeof x === 'object' && x ? [h('strong', {}, String(x.pertanyaan || '')), h('br'), Array.isArray(x.jawaban) ? x.jawaban.join('; ') : String(x.jawaban || '—')] : String(x))))
      : h('p', {}, String(j));
  return h('div', {},
    h('p', { class: 'muted kecil' }, 'Jawaban refleksi (berpikir reflektif) dan transendensi (menghubungkan ke situasi lain) dari siswa. Berguna sebagai data kualitatif.'),
    daftar.map((r) => h('div', { class: 'kartu' },
      h('p', { class: 'kecil muted', style: { margin: 0 } }, `${r.kode_siswa} · ${r.nama} · ${r.aktivitas} · ${r.waktu.replace('T', ' ')}`),
      r.pertanyaan ? h('h3', {}, r.pertanyaan) : null,
      tulis(r.jawaban),
    )),
  );
}

async function antreanPenilaian(idKelas) {
  const daftar = await api(`/guru/kelas/${idKelas}/penilaian`);
  if (!daftar.length) return h('p', { class: 'muted' }, 'Tidak ada penjelasan teks yang perlu dinilai.');
  return h('div', {},
    h('p', { class: 'muted kecil' }, 'Skor otomatis dihitung dari pilihan keputusan dan alasan. Baca penjelasan siswa, lalu konfirmasi atau ubah skornya.'),
    daftar.map(kartuPenilaian),
  );
}

function kartuPenilaian(j) {
  const status = h('span', { class: 'kecil muted', 'aria-live': 'polite' });
  const idKom = buatId('komentar');
  const komentar = h('input', { id: idKom, class: 'input', maxlength: 500, value: j.komentar_guru || '', placeholder: 'Komentar (opsional)' });
  const tombolSkor = [];
  const simpan = async (skor) => {
    status.textContent = 'Menyimpan…';
    try {
      await api(`/guru/jawaban/${j.jawaban_id}`, { method: 'PATCH', body: { skor_guru: skor, komentar: komentar.value || null } });
      j.skor_guru = skor;
      tombolSkor.forEach((b, i) => b.setAttribute('aria-pressed', String(i === skor)));
      status.textContent = 'Tersimpan ✓';
    } catch (e) {
      status.textContent = e.message;
    }
  };
  for (let s = 0; s <= j.skor_maks; s++) {
    tombolSkor.push(h('button', { type: 'button', class: 'tombol kecil', 'aria-pressed': String(j.skor_guru !== null && s === j.skor_guru), onclick: () => simpan(s) }, `Skor ${s}`));
  }
  return h('div', { class: 'kartu' },
    h('p', { class: 'kecil muted', style: { margin: 0 } }, `${j.kode_siswa} · ${j.nama} · ${j.jenis === 'pre' ? 'Pretest' : 'Posttest'}`),
    h('h3', {}, `Soal ${j.soal_no} (${j.judul}), tahap ${j.tahap_no}`),
    h('p', { class: 'kecil' }, j.instruksi),
    h('ul', { class: 'ringkasan' },
      h('li', {}, h('strong', {}, 'Keputusan: '), j.keputusan || '—'),
      h('li', {}, h('strong', {}, 'Alasan: '), j.alasan || '—'),
      h('li', {}, h('strong', {}, 'Penjelasan: '), j.teks || '—'),
    ),
    h('p', { class: 'kecil' }, `Skor otomatis: ${j.skor_otomatis}/${j.skor_maks}`, j.skor_guru !== null ? ` · Skor guru: ${j.skor_guru}` : ''),
    h('label', { class: 'medan', for: idKom }, h('span', {}, 'Komentar'), komentar),
    h('div', { class: 'baris-tombol', style: { marginTop: 0 } }, tombolSkor),
    status,
  );
}
