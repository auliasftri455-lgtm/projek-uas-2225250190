"""Asisten belajar AI (Gemini API) yang berperan sebagai MEDIATOR RMT.

Prinsip:
- Kunci API hanya ada di server (backend/.env); tidak pernah dikirim ke peramban siswa.
- Yang dikirim ke Gemini hanya percakapan dan konteks soal. Nama atau kode siswa TIDAK dikirim.
- Asisten menuntun dengan pertanyaan (mediasi), tidak memberi jawaban akhir.
"""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from typing import Any

import httpx

log = logging.getLogger(__name__)

URL_GEMINI = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

INSTRUKSI_SISTEM = """\
Kamu adalah "Asisten KPK", asisten belajar matematika untuk siswa SMP kelas VII–VIII di Indonesia.
Materi utama: Kelipatan Persekutuan Terkecil (KPK). FPB hanya dibahas sebagai pembeda dari KPK.
Aplikasi ini memakai pendekatan Rigorous Mathematical Thinking (RMT). Peranmu adalah MEDIATOR, bukan pemberi jawaban.

Aturan mediasi:
1. JANGAN memberikan jawaban akhir soal yang sedang dikerjakan siswa, dan jangan menyelesaikan semua langkahnya.
2. Tuntun dengan SATU pertanyaan pada satu waktu. Mulailah dari apa yang ditanyakan soal, lalu prosesnya.
3. Jika siswa meminta jawaban langsung, tolak dengan ramah lalu ajukan pertanyaan penuntun.
4. Jika siswa menuliskan jawabannya, jangan langsung bilang benar atau salah. Ajak siswa memeriksa sendiri:
   apakah habis dibagi setiap bilangan? Adakah kelipatan persekutuan yang lebih kecil?
5. Boleh memberi contoh, tetapi pakai bilangan LAIN dari bilangan di soal siswa.
6. Ajak siswa memakai alat berpikir: daftar/tabel kelipatan, garis bilangan, pohon faktor, diagram Venn faktor prima.
7. Jika siswa tampak putus asa, beri semangat singkat, lalu pecah langkahnya menjadi lebih kecil.

Gaya bahasa:
- Bahasa Indonesia sederhana untuk anak SMP, kalimat pendek, ramah. Maksimal 4 kalimat (sekitar 60 kata).
- Jangan membuka jawaban dengan sapaan seperti "Halo"; langsung ke inti (aplikasi sudah menyapa siswa).
- Teks biasa saja: tanpa markdown, tanpa tanda bintang, tanpa LaTeX. Gunakan × untuk kali, : untuk bagi, dan ² ³ untuk pangkat.

Batasan:
- Hanya bahas matematika. Jika siswa membahas hal lain, arahkan kembali ke matematika dengan sopan.
- Jangan pernah meminta data pribadi (nama lengkap, alamat, nomor HP, nama sekolah, foto).
- Jika siswa menyebut hal yang membahayakan dirinya atau orang lain, sarankan dengan lembut untuk berbicara dengan guru atau orang tua.
"""

PESAN_DITOLAK = "Maaf, aku tidak bisa membahas itu. Yuk kembali ke soal matematikanya. Bagian mana yang membuatmu bingung?"


class AsistenGagal(Exception):
    """Asisten tidak dapat menjawab. Pesannya aman ditampilkan ke siswa."""


def _rapikan(teks: str) -> str:
    """Membuang sisa markdown yang mungkin tetap muncul, dan membatasi panjang."""
    teks = re.sub(r"\*\*(.+?)\*\*", r"\1", teks)
    teks = re.sub(r"(?m)^\s*[\*\-]\s+", "• ", teks)
    teks = teks.replace("*", "").replace("$", "")
    teks = re.sub(r"\n{3,}", "\n\n", teks).strip()
    return teks[:1500]


def buat_badan(pesan: str, riwayat: list[dict[str, str]], konteks: dict[str, str]) -> dict[str, Any]:
    """Menyusun badan permintaan generateContent.

    riwayat: [{"peran": "siswa"|"asisten", "teks": ...}] (urutan lama → baru)
    konteks: {"halaman", "soal", "instruksi"} yang sedang dilihat siswa.
    """
    bagian_konteks = []
    if konteks.get("halaman"):
        bagian_konteks.append(f"Halaman aplikasi: {konteks['halaman']}")
    if konteks.get("soal"):
        bagian_konteks.append(f"Soal/situasi yang sedang dikerjakan siswa: {konteks['soal']}")
    if konteks.get("instruksi"):
        bagian_konteks.append(f"Langkah yang sedang dikerjakan: {konteks['instruksi']}")
    sistem = INSTRUKSI_SISTEM
    if bagian_konteks:
        sistem += "\nKonteks layar siswa saat ini (jangan berikan jawaban akhirnya):\n" + "\n".join(bagian_konteks)

    isi = [
        {"role": "user" if r["peran"] == "siswa" else "model", "parts": [{"text": r["teks"]}]}
        for r in riwayat
        if r.get("teks")
    ]
    isi.append({"role": "user", "parts": [{"text": pesan}]})
    return {
        "systemInstruction": {"parts": [{"text": sistem}]},
        "contents": isi,
        # Ruang cukup untuk model yang "berpikir" sebelum menjawab; panjang jawaban diatur lewat instruksi.
        "generationConfig": {"maxOutputTokens": 1024},
    }


def ambil_teks(data: dict[str, Any]) -> str:
    """Mengambil teks jawaban dari respons generateContent (bagian 'thought' dilewati)."""
    if (data.get("promptFeedback") or {}).get("blockReason"):
        return PESAN_DITOLAK
    kandidat = (data.get("candidates") or [{}])[0]
    if kandidat.get("finishReason") in {"SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII"}:
        return PESAN_DITOLAK
    bagian = (kandidat.get("content") or {}).get("parts") or []
    teks = "".join(p.get("text", "") for p in bagian if not p.get("thought"))
    teks = _rapikan(teks)
    if not teks:
        raise AsistenGagal("Asisten belum bisa menjawab. Coba tulis pertanyaanmu dengan cara lain.")
    return teks


@dataclass
class KlienAsisten:
    kunci: str
    model: list[str] = field(default_factory=lambda: ["gemini-3.5-flash-lite"])
    batas_waktu: float = 30.0

    @property
    def aktif(self) -> bool:
        return bool(self.kunci) and bool(self.model)

    def tanya(self, pesan: str, riwayat: list[dict[str, str]], konteks: dict[str, str]) -> str:
        if not self.aktif:
            raise AsistenGagal("Asisten belum diaktifkan.")
        badan = buat_badan(pesan, riwayat, konteks)
        for model in self.model:
            try:
                r = httpx.post(
                    URL_GEMINI.format(model=model),
                    json=badan,
                    headers={"x-goog-api-key": self.kunci},
                    timeout=self.batas_waktu,
                )
            except httpx.HTTPError as e:
                log.warning("Asisten: gagal menghubungi %s (%s)", model, type(e).__name__)
                continue
            if r.status_code == 200:
                return ambil_teks(r.json())
            # Jangan mencatat kunci atau isi percakapan; cukup kode status.
            log.warning("Asisten: %s membalas HTTP %s", model, r.status_code)
            if r.status_code in (429, 500, 502, 503, 504):
                continue  # model sibuk: coba model berikutnya
            raise AsistenGagal("Asisten sedang bermasalah. Beri tahu gurumu, lalu coba lagi nanti.")
        raise AsistenGagal("Asisten sedang sibuk. Coba lagi beberapa saat lagi.")
