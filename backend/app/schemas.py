from __future__ import annotations

from typing import Annotated, Any, Literal

from pydantic import BaseModel, Field


class MasukSiswa(BaseModel):
    kode_kelas: str | None = Field(default=None, min_length=3, max_length=12)
    nama_panggilan: str = Field(min_length=1, max_length=40)


class MasukGuru(BaseModel):
    nama_pengguna: str = Field(min_length=3, max_length=40)
    pin: str = Field(min_length=4, max_length=12)


class Saya(BaseModel):
    id: int
    peran: str
    nama: str
    kode_siswa: str | None = None
    kelas: str | None = None


class MulaiTes(BaseModel):
    jenis: Literal["pre", "post"]


class JawabTahap(BaseModel):
    soal_no: int = Field(ge=1, le=4)
    tahap_no: int = Field(ge=1, le=10)
    isian: dict[str, Any]


class EntriLog(BaseModel):
    # "petunjuk" = pertanyaan mediasi RMT; "rmt" = aktivitas RMT selesai; "refleksi" = refleksi/transendensi
    jenis: Literal["petunjuk", "buka_catatan", "latihan", "diagnostik", "beban", "rmt", "refleksi"]
    data: dict[str, Any] = {}


class KirimLog(BaseModel):
    entri: list[EntriLog] = Field(max_length=200)


class BuatKelas(BaseModel):
    nama: str = Field(min_length=1, max_length=80)


class NilaiGuru(BaseModel):
    skor_guru: int | None = Field(default=None, ge=0, le=2)
    komentar: str | None = Field(default=None, max_length=500)


class PesanRiwayat(BaseModel):
    peran: Literal["siswa", "asisten"]
    teks: str = Field(max_length=1500)


class KonteksAsisten(BaseModel):
    """Apa yang sedang dilihat dan dialami siswa; dipakai untuk merancang bimbingan (bukan data pribadi)."""

    halaman: str = Field(default="", max_length=60)
    soal: str = Field(default="", max_length=1200)
    instruksi: str = Field(default="", max_length=400)
    fase: int | None = Field(default=None, ge=1, le=3)  # fase RMT aktivitas
    aktivitas: str = Field(default="", max_length=60)
    fungsi: list[Annotated[str, Field(max_length=60)]] = Field(default=[], max_length=6)  # fungsi kognitif langkah ini
    langkah_ke: int | None = Field(default=None, ge=1, le=30)
    langkah_total: int | None = Field(default=None, ge=1, le=30)
    salah: int = Field(default=0, ge=0, le=99)  # percobaan salah di langkah ini
    mediasi: int = Field(default=0, ge=0, le=10)  # pertanyaan mediasi yang sudah dibuka di langkah ini
    kesulitan: Literal["", "memahami_soal", "memilih_strategi", "prosedur", "memeriksa"] = ""


class TanyaAsisten(BaseModel):
    pesan: str = Field(min_length=1, max_length=500)
    riwayat: list[PesanRiwayat] = Field(default=[], max_length=12)
    konteks: KonteksAsisten = KonteksAsisten()
