// Uji konsistensi isi RMT: setiap langkah dapat diselesaikan dengan kunci contohnya,
// fungsi kognitif valid, mediasi lengkap, dan bilangan soal tes tidak bocor ke materi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AKTIVITAS, FASE, JUMLAH_AKTIVITAS } from '../js/rmt/aktivitas.js';
import { FUNGSI } from '../js/rmt/fungsi.js';
import { buatSoalLevel } from '../js/latihan-gen.js';
import { bagianVenn } from '../js/components/visual.js';
import { fpb, kpk } from '../js/kpk.js';

const bacaJson = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const bankLatihan = bacaJson('../../shared/soal/latihan.json');
const vektor = bacaJson('../../shared/test_vectors/kpk.json');

/** rng berbenih agar uji dapat diulang */
function rngBenih(benih) {
  let a = benih;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cekLangkah(lk, konteks) {
  assert.ok(lk.instruksi?.length > 5, `${konteks}: instruksi kosong`);
  assert.ok(Array.isArray(lk.fungsi) && lk.fungsi.length, `${konteks}: fungsi kognitif kosong`);
  for (const f of lk.fungsi) assert.ok(FUNGSI[f], `${konteks}: fungsi tidak dikenal "${f}"`);
  if (!lk.bebas) {
    assert.equal(lk.mediasi?.length, 3, `${konteks}: mediasi harus 3 tingkat`);
    for (const m of lk.mediasi) assert.ok(typeof m === 'string' || typeof m === 'function', `${konteks}: mediasi tidak valid`);
    const kosong = lk.periksa(lk.kunciContoh === undefined ? undefined : Array.isArray(lk.kunciContoh) ? [] : typeof lk.kunciContoh === 'object' ? {} : typeof lk.kunciContoh === 'number' ? null : '');
    assert.equal(kosong.benar, false, `${konteks}: isian kosong tidak boleh dinilai benar`);
  }
  const hasil = lk.periksa(lk.kunciContoh);
  assert.ok(hasil.benar, `${konteks}: kunci contoh ditolak — ${hasil.pesan}`);
  assert.equal(typeof lk.ringkas(lk.kunciContoh), 'string');
}

test('aktivitas: id unik, fase valid, pengantar MLE lengkap', () => {
  const id = AKTIVITAS.map((a) => a.id);
  assert.equal(new Set(id).size, id.length);
  for (const a of AKTIVITAS) {
    assert.ok(FASE[a.fase], a.id);
    for (const k of ['judul', 'tujuan', 'makna', 'alat']) assert.ok(a[k], `${a.id}: ${k} kosong`);
    for (const f of a.fungsi) assert.ok(FUNGSI[f], `${a.id}: fungsi ${f}`);
  }
  assert.ok(JUMLAH_AKTIVITAS[1] >= 3 && JUMLAH_AKTIVITAS[2] >= 3 && JUMLAH_AKTIVITAS[3] >= 2);
});

for (const a of AKTIVITAS) {
  test(`aktivitas ${a.id}: setiap langkah dapat diselesaikan`, () => {
    // ulangi dengan beberapa urutan opsi acak
    for (let i = 0; i < 5; i++) a.langkah().forEach((lk, n) => cekLangkah(lk, `${a.id} langkah ${n + 1}`));
  });
}

test('materi tidak memakai pasangan bilangan soal tes (mencegah kontaminasi posttest)', () => {
  const teks = AKTIVITAS.flatMap((a) => [a.kartu?.teks || '', ...a.langkah().map((l) => l.instruksi)]).join(' | ');
  for (const terlarang of [/\b8 dan 12\b/, /\(8, 12\)/, /\b18 dan 24\b/, /\(18, 24\)/, /\b6 dan 8\b/, /\(6, 8\)/, /4, 6,? dan 10/]) {
    assert.ok(!terlarang.test(teks), `ditemukan ${terlarang}`);
  }
});

for (const level of [1, 2, 3, 4, 5]) {
  test(`latihan level ${level}: semua langkah dapat diselesaikan`, () => {
    for (const benih of [1, 2, 3]) {
      const soal = buatSoalLevel(level, bankLatihan, rngBenih(benih));
      assert.equal(soal.length, 5);
      soal.forEach((s, i) => s.langkah.forEach((lk, n) => cekLangkah(lk, `L${level} soal ${i + 1} langkah ${n + 1}`)));
    }
  });
}

test('diagram Venn: hasil kali semua bagian = KPK, bagian tengah = FPB', () => {
  const kali = (arr) => arr.reduce((x, y) => x * y, 1);
  assert.deepEqual(bagianVenn(20, 30), { kiri: [2], tengah: [2, 5], kanan: [3] });
  for (const k of vektor.kasus.filter((x) => x.bilangan.length === 2)) {
    const [a, b] = k.bilangan;
    const v = bagianVenn(a, b);
    assert.equal(kali([...v.kiri, ...v.tengah, ...v.kanan]), kpk(a, b), `${a}, ${b}`);
    assert.equal(kali(v.tengah), fpb(a, b), `${a}, ${b}`);
  }
});

test('latihan level 2: faktor prima bilangan tidak lebih dari 7', async () => {
  const { faktorisasi } = await import('../js/kpk.js');
  for (let benih = 1; benih <= 20; benih++) {
    for (const s of buatSoalLevel(2, bankLatihan, rngBenih(benih))) {
      for (const n of s.teks.match(/[0-9]+/g).map(Number)) {
        assert.ok(Object.keys(faktorisasi(n)).every((p) => Number(p) <= 7), `${n} di "${s.teks}"`);
      }
    }
  }
});
