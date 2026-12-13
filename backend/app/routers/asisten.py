"""API asisten belajar AI. Hanya untuk siswa, tidak tersedia selama tes, dan dibatasi jumlahnya."""

from __future__ import annotations

import json
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..auth import siswa_saat_ini
from ..core.asisten import AsistenGagal, KlienAsisten, rancang_bimbingan
from ..db import get_db
from ..models import LogAktivitas, Pengguna, SesiTes, sekarang
from ..schemas import TanyaAsisten

router = APIRouter(prefix="/api/asisten", tags=["asisten"])


def _klien(request: Request) -> KlienAsisten:
    return request.app.state.asisten


def _jumlah_tanya(db: Session, siswa_id: int, sejak) -> int:
    return db.scalar(
        select(func.count(LogAktivitas.id)).where(
            LogAktivitas.siswa_id == siswa_id, LogAktivitas.jenis == "asisten", LogAktivitas.waktu >= sejak
        )
    ) or 0


@router.get("/status")
def status(request: Request) -> dict:
    klien = _klien(request)
    return {"aktif": klien.aktif, "penyedia": list(getattr(klien, "nama_penyedia", []))}


@router.post("/tanya")
def tanya(
    data: TanyaAsisten,
    request: Request,
    siswa: Pengguna = Depends(siswa_saat_ini),
    db: Session = Depends(get_db),
) -> dict:
    klien = _klien(request)
    if not klien.aktif:
        raise HTTPException(503, "Asisten belum diaktifkan.")

    # Menjaga keabsahan pretest/posttest: asisten tidak boleh membantu selama tes.
    tes_berjalan = db.scalar(select(SesiTes.id).where(SesiTes.siswa_id == siswa.id, SesiTes.selesai.is_(None)))
    if tes_berjalan:
        raise HTTPException(423, "Asisten tidak tersedia selama tes. Selesaikan dan kumpulkan tesmu dulu.")

    per_jam, per_hari = request.app.state.batas_asisten
    kini = sekarang()
    if _jumlah_tanya(db, siswa.id, kini - timedelta(hours=1)) >= per_jam:
        raise HTTPException(429, "Kamu sudah banyak bertanya dalam satu jam ini. Coba pikirkan sendiri dulu, lalu tanya lagi nanti.")
    if _jumlah_tanya(db, siswa.id, kini - timedelta(days=1)) >= per_hari:
        raise HTTPException(429, "Batas pertanyaan hari ini sudah tercapai. Lanjutkan besok, ya.")

    riwayat = [r.model_dump() for r in data.riwayat]
    konteks = data.konteks.model_dump()
    bimbingan = rancang_bimbingan(riwayat, konteks)
    try:
        jawaban = klien.tanya(data.pesan.strip(), riwayat, konteks)
    except AsistenGagal as e:
        raise HTTPException(503, str(e)) from None

    # Dicatat untuk batas dan penelitian: rencana bimbingannya, BUKAN isi percakapan.
    db.add(LogAktivitas(
        siswa_id=siswa.id,
        jenis="asisten",
        data_json=json.dumps({
            "halaman": data.konteks.halaman,
            "fase": bimbingan.fase,
            "kesulitan": bimbingan.jenis,
            "tingkat": bimbingan.tingkat,
            "panjang_pesan": len(data.pesan),
        }),
    ))
    db.commit()
    return {
        "jawaban": jawaban,
        "bimbingan": {"kesulitan": bimbingan.jenis, "tingkat": bimbingan.tingkat, "tahap_ml": bimbingan.tahap_ml, "beban": bimbingan.beban},
    }
