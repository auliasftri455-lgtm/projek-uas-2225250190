import pytest
from fastapi.testclient import TestClient

from app.core.asisten import KlienAsisten
from app.main import create_app

from .test_penilaian import KUNCI


@pytest.fixture
def app(tmp_path):
    # Asisten nonaktif di uji: tidak boleh ada panggilan jaringan sungguhan.
    return create_app(f"sqlite:///{(tmp_path / 'uji.db').as_posix()}", asisten_klien=KlienAsisten())


@pytest.fixture
def guru(app):
    c = TestClient(app)
    r = c.post("/api/daftar/guru", json={"nama_pengguna": "bu_guru", "pin": "1234"})
    assert r.status_code == 201
    return c


@pytest.fixture
def kelas(guru):
    r = guru.post("/api/guru/kelas", json={"nama": "VII A"})
    assert r.status_code == 201
    return r.json()


def siswa_masuk(app, kode, nama="Indah"):
    c = TestClient(app)
    r = c.post("/api/masuk/siswa", json={"kode_kelas": kode, "nama_panggilan": nama})
    assert r.status_code == 200, r.text
    return c


def kerjakan_semua(c, jenis="pre"):
    sesi = c.post("/api/tes/mulai", json={"jenis": jenis}).json()["sesi_id"]
    for no, tahap in KUNCI.items():
        for t, isian in tahap.items():
            r = c.post(f"/api/tes/{sesi}/jawab", json={"soal_no": no, "tahap_no": t, "isian": isian})
            assert r.json() == {"tersimpan": True}
    return sesi


def test_alur_lengkap_skor_24(app, guru, kelas):
    c = siswa_masuk(app, kelas["kode"])
    sesi = kerjakan_semua(c)
    rekap = c.post(f"/api/tes/{sesi}/selesai").json()
    assert rekap["total"] == 24
    assert rekap["skor"] == {"MR": 6, "FS": 6, "EM": 6, "IE": 6}
    assert rekap["menunggu_guru"] == 1  # soal 4 tahap 6 berisi teks

    hasil = guru.get(f"/api/guru/kelas/{kelas['id']}/hasil").json()
    assert hasil["siswa"][0]["sesi"][0]["total"] == 24

    antre = guru.get(f"/api/guru/kelas/{kelas['id']}/penilaian").json()
    assert len(antre) == 1 and antre[0]["teks"].startswith("Tidak setuju")
    r = guru.patch(f"/api/guru/jawaban/{antre[0]['jawaban_id']}", json={"skor_guru": 0, "komentar": "Kurang"})
    assert r.json()["skor_akhir"] == 0
    assert c.get("/api/tes/riwayat").json()[0]["total"] == 23

    csv = guru.get(f"/api/guru/kelas/{kelas['id']}/ekspor.csv").text
    kode = c.get("/api/saya").json()["kode_siswa"]
    assert f"{kode},pre,6,6,6,5,23," in csv
    assert "Indah" not in csv  # ekspor tanpa nama


def test_soal_tes_tanpa_kunci(app):
    teks = TestClient(app).get("/api/soal/tes").text
    assert "kunci" not in teks and "rubrik" not in teks


def test_siswa_melanjutkan_sesi(app, kelas):
    c = siswa_masuk(app, kelas["kode"])
    s1 = c.post("/api/tes/mulai", json={"jenis": "pre"}).json()
    c.post(f"/api/tes/{s1['sesi_id']}/jawab", json={"soal_no": 1, "tahap_no": 1, "isian": {"pilih": 0}})
    c2 = siswa_masuk(app, kelas["kode"], nama="  indah ")  # HP lain, nama sama
    s2 = c2.post("/api/tes/mulai", json={"jenis": "pre"}).json()
    assert s2["sesi_id"] == s1["sesi_id"]
    assert s2["jawaban"] == {"1": {"1": {"pilih": 0}}}


def test_hak_akses(app, guru, kelas):
    c = siswa_masuk(app, kelas["kode"])
    assert c.get(f"/api/guru/kelas/{kelas['id']}/hasil").status_code == 403
    assert TestClient(app).post("/api/tes/mulai", json={"jenis": "pre"}).status_code == 401
    lain = siswa_masuk(app, kelas["kode"], nama="Budi")
    sesi = kerjakan_semua(c)
    assert lain.post(f"/api/tes/{sesi}/selesai").status_code == 404
    # guru lain tidak bisa melihat kelas ini
    g2 = TestClient(app)
    g2.post("/api/daftar/guru", json={"nama_pengguna": "pak_guru", "pin": "9999"})
    assert g2.get(f"/api/guru/kelas/{kelas['id']}/hasil").status_code == 404


def test_masuk_salah(app, guru):
    c = TestClient(app)
    assert c.post("/api/masuk/siswa", json={"kode_kelas": "ZZZZZZ", "nama_panggilan": "A"}).status_code == 404
    assert c.post("/api/masuk/guru", json={"nama_pengguna": "bu_guru", "pin": "0000"}).status_code == 401


def test_tes_selesai_tidak_bisa_diubah(app, kelas):
    c = siswa_masuk(app, kelas["kode"])
    sesi = kerjakan_semua(c)
    c.post(f"/api/tes/{sesi}/selesai")
    r = c.post(f"/api/tes/{sesi}/jawab", json={"soal_no": 1, "tahap_no": 1, "isian": {"pilih": 1}})
    assert r.status_code == 409


def test_log(app, kelas):
    c = siswa_masuk(app, kelas["kode"])
    r = c.post("/api/log", json={"entri": [{"jenis": "petunjuk", "data": {"level": 1}}]})
    assert r.status_code == 204


def test_rmt_progres_refleksi_dan_csv(app, guru, kelas):
    c = siswa_masuk(app, kelas["kode"])
    log = [
        {"jenis": "rmt", "data": {"fase": 1, "aktivitas": "f1-pola", "mediasi": 2, "salah": 1}},
        {"jenis": "rmt", "data": {"fase": 1, "aktivitas": "f1-pola", "mediasi": 0, "salah": 0}},  # diulang: tetap 1
        {"jenis": "rmt", "data": {"fase": 2, "aktivitas": "f2-temukan"}},
        {"jenis": "rmt", "data": {"fase": "bukan angka"}},  # data rusak diabaikan
        {"jenis": "latihan", "data": {"level": 1, "soal": 1, "bintang": 3}},
        {"jenis": "petunjuk", "data": {"asal": "rmt", "ke": 1}},
        {"jenis": "refleksi", "data": {"aktivitas": "f1-pola", "jenis": "transendensi", "pertanyaan": "Di mana lagi?", "jawaban": ["Jadwal"]}},
        {"jenis": "refleksi", "data": {"aktivitas": "f3-refleksi", "jenis": "refleksi", "jawaban": [{"pertanyaan": "Satu hal", "jawaban": "KPK itu terkecil"}]}},
    ]
    assert c.post("/api/log", json={"entri": log}).status_code == 204

    hasil = guru.get(f"/api/guru/kelas/{kelas['id']}/hasil").json()
    assert hasil["siswa"][0]["rmt"] == {"fase1": 1, "fase2": 1, "fase3": 0, "latihan": 1, "refleksi": 2, "asisten": 0, "kesulitan_ai": {"memahami_soal": 0, "memilih_strategi": 0, "prosedur": 0, "memeriksa": 0, "lainnya": 0}}

    refleksi = guru.get(f"/api/guru/kelas/{kelas['id']}/refleksi").json()
    assert {r["aktivitas"] for r in refleksi} == {"f1-pola", "f3-refleksi"}
    assert any(r["jawaban"] == ["Jadwal"] for r in refleksi)

    sesi = kerjakan_semua(c)
    c.post(f"/api/tes/{sesi}/selesai")
    # aktivitas SETELAH tes dikumpulkan tidak ikut dihitung pada baris tes itu
    c.post("/api/log", json={"entri": [{"jenis": "rmt", "data": {"fase": 3, "aktivitas": "f3-transfer"}}]})
    baris = guru.get(f"/api/guru/kelas/{kelas['id']}/ekspor.csv").text.strip().splitlines()
    kepala = baris[0].lstrip("\ufeff").split(",")
    data = dict(zip(kepala, baris[1].split(",")))
    assert data["jumlah_mediasi"] == "0"  # mediasi terjadi sebelum tes dimulai
    assert (data["aktivitas_fase1"], data["aktivitas_fase2"], data["aktivitas_fase3"]) == ("1", "1", "0")
    assert (data["soal_latihan"], data["jumlah_refleksi"]) == ("1", "2")


def test_refleksi_hanya_untuk_guru_kelas_itu(app, guru, kelas):
    c = siswa_masuk(app, kelas["kode"])
    assert c.get(f"/api/guru/kelas/{kelas['id']}/refleksi").status_code == 403
    g2 = TestClient(app)
    g2.post("/api/daftar/guru", json={"nama_pengguna": "pak_lain", "pin": "5555"})
    assert g2.get(f"/api/guru/kelas/{kelas['id']}/refleksi").status_code == 404
