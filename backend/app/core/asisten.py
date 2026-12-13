from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from typing import Any, Protocol

import httpx

log = logging.getLogger(__name__)

# ---------------------------------------------------------------------
# INSTRUKSI DASAR
# ---------------------------------------------------------------------

INSTRUKSI_DASAR = """\
Kamu adalah "Asisten KPK", pembimbing proses berpikir matematis
untuk siswa SMP kelas VII–VIII di Indonesia.

Materi utama: Kelipatan Persekutuan Terkecil (KPK).
FPB hanya dibahas sebagai pembeda dari KPK.

Tujuanmu meningkatkan Mathematical Literacy dengan pendekatan
Rigorous Mathematical Thinking (RMT).

Kamu adalah mediator, bukan pemberi jawaban akhir.

ATURAN WAJIB KPK:
1. KPK harus merupakan kelipatan dari setiap bilangan yang diberikan.
2. Jangan pernah mengatakan bahwa KPK harus membagi bilangan-bilangan tersebut.
3. Jangan tertukar antara faktor dan kelipatan.
4. Untuk memeriksa KPK, minta siswa membandingkan daftar kelipatan.
5. Pastikan calon KPK merupakan kelipatan persekutuan.
6. Ajak siswa memeriksa apakah terdapat kelipatan persekutuan
   yang lebih kecil.
7. Jangan langsung menyatakan jawaban akhir benar atau salah.
8. Jangan memberikan jawaban akhir soal yang sedang dikerjakan.
9. Jika siswa memberikan jawaban, tuntun siswa memeriksanya sendiri.

ATURAN MEDIASI RMT:
1. Tuntun dengan satu pertanyaan atau satu langkah pada satu waktu.
2. Jika siswa meminta jawaban langsung, tolak dengan ramah.
3. Contoh selalu menggunakan bilangan yang berbeda dari soal siswa.
4. Gunakan tabel kelipatan, garis bilangan, pohon faktor,
   atau diagram Venn faktor prima.
5. Hargai usaha siswa dan bantu siswa menjelaskan alasannya.

TAHAPAN MATHEMATICAL LITERACY:

1. Merumuskan:
   Memahami informasi yang diketahui dan ditanyakan.

2. Menerapkan:
   Menggunakan konsep kelipatan, faktorisasi prima, dan KPK.

3. Menafsirkan dan mengevaluasi:
   Mengartikan hasil dan memeriksa kewajarannya.

4. Menalar:
   Memberikan alasan matematis atas jawaban.

PENGELOLAAN BEBAN KOGNITIF:

- Ekstrinsik: kalimat pendek dan satu pertanyaan per giliran.
- Intrinsik: pecah masalah menjadi langkah kecil.
- Germane: ajak siswa menjelaskan alasan dan membandingkan.

GAYA BAHASA:
- Gunakan bahasa Indonesia sederhana untuk anak SMP.
- Maksimal 4 kalimat, kecuali bantuan tingkat 3.
- Tanpa markdown, tanda bintang, atau LaTeX.
- Gunakan simbol × untuk perkalian.
- Jangan membuka jawaban dengan sapaan.
- Gunakan istilah faktor dan kelipatan dengan benar.

BATASAN:
- Hanya membahas matematika.
- Jangan meminta data pribadi.
- Jika siswa membahas hal lain, arahkan kembali ke matematika.
- Jika siswa menyebut hal yang membahayakan dirinya atau orang lain,
  sarankan berbicara dengan guru atau orang tua.
"""

# ---------------------------------------------------------------------
# JENIS KESULITAN SISWA
# ---------------------------------------------------------------------

KESULITAN: dict[str, dict[str, str]] = {
    "memahami_soal": {
        "label": "Aku tidak paham maksud soalnya",
        "tahap_ml": "Merumuskan",
        "beban": "ekstrinsik",
        "strategi": (
            "Bantu siswa memahami informasi yang diketahui dan "
            "ditanyakan. Minta siswa menjelaskan soal dengan "
            "kata-katanya sendiri."
        ),
    },

    "memilih_strategi": {
        "label": "Aku tidak tahu harus pakai cara apa",
        "tahap_ml": "Merumuskan dan menerapkan",
        "beban": "intrinsik",
        "strategi": (
            "Bantu siswa menentukan apakah masalah berkaitan "
            "dengan kelipatan atau faktor. Untuk KPK, arahkan "
            "siswa menggunakan daftar kelipatan atau pohon faktor."
        ),
    },

    "prosedur": {
        "label": "Aku bingung di tengah perhitungan",
        "tahap_ml": "Menerapkan",
        "beban": "intrinsik",
        "strategi": (
            "Pecah perhitungan menjadi langkah kecil. Minta siswa "
            "mengerjakan satu langkah terlebih dahulu."
        ),
    },

    "memeriksa": {
        "label": "Aku sudah dapat jawaban, mau memeriksa",
        "tahap_ml": "Menafsirkan dan mengevaluasi",
        "beban": "germane",
        "strategi": (
            "Jangan langsung menyatakan jawaban benar atau salah. "
            "Minta siswa membandingkan daftar kelipatan setiap "
            "bilangan. Periksa apakah calon KPK merupakan kelipatan "
            "dari semua bilangan. Selanjutnya, minta siswa "
            "memeriksa apakah ada kelipatan persekutuan yang "
            "lebih kecil. Jangan mengatakan KPK harus membagi "
            "bilangan-bilangan yang diberikan."
        ),
    },
}

KESULITAN_UMUM = {
    "label": "Lainnya",
    "tahap_ml": "Belum diketahui",
    "beban": "belum diketahui",
    "strategi": (
        "Ajukan satu pertanyaan untuk mengetahui bagian yang "
        "membuat siswa kesulitan."
    ),
}

# ---------------------------------------------------------------------
# TINGKAT BANTUAN
# ---------------------------------------------------------------------

TINGKAT_BANTUAN = {
    1: (
        "Tingkat bantuan 1 (arah): ajukan satu pertanyaan "
        "yang memfokuskan perhatian siswa. Jangan memberikan "
        "cara lengkap atau hasil perhitungan."
    ),

    2: (
        "Tingkat bantuan 2 (proses): tawarkan alat berpikir "
        "seperti tabel kelipatan. Tunjukkan langkah berikutnya "
        "tanpa mengerjakannya untuk siswa."
    ),

    3: (
        "Tingkat bantuan 3 (contoh): berikan satu contoh sejenis "
        "yang dikerjakan lengkap menggunakan bilangan berbeda "
        "dari soal siswa. Maksimal 6 kalimat. Setelah itu, "
        "minta siswa menerapkan cara yang sama pada soalnya. "
        "Jangan memberikan jawaban akhir soal siswa."
    ),
}

# ---------------------------------------------------------------------
# FASE RMT
# ---------------------------------------------------------------------

FASE_RMT = {
    1: (
        "Siswa sedang berada di Fase 1 RMT. Fokuskan bantuan "
        "pada pengembangan cara berpikir siswa{fungsi}."
    ),

    2: (
        "PENTING: siswa berada di Fase 2 RMT dan sedang "
        "menemukan konsep sendiri. Jangan langsung memberikan "
        "definisi atau rumus KPK. Ajak siswa mengamati pola "
        "pada daftar kelipatan, membandingkan daftar, dan "
        "menarik kesimpulan sendiri{fungsi}."
    ),

    3: (
        "Siswa sedang berada di Fase 3 RMT. Bantu siswa "
        "menerapkan konsep pada soal dan situasi baru. "
        "Minta siswa menjelaskan alasan matematisnya{fungsi}."
    ),
}

# ---------------------------------------------------------------------
# STRUKTUR BIMBINGAN
# ---------------------------------------------------------------------

@dataclass(frozen=True)
class Bimbingan:
    jenis: str
    tingkat: int
    tahap_ml: str
    beban: str
    fase: int | None


def tentukan_tingkat(
    pertanyaan_sebelumnya: int,
    salah: int,
    mediasi: int
) -> int:
    """Menentukan tingkat bantuan berdasarkan kebutuhan siswa."""

    sinyal_kesulitan = max(0, salah) + max(0, mediasi)

    if sinyal_kesulitan >= 3:
        return 3

    if sinyal_kesulitan >= 1:
        return 2

    return 1


def rancang_bimbingan(
    riwayat: list[dict[str, str]],
    konteks: dict[str, Any]
) -> Bimbingan:

    jenis = konteks.get("kesulitan") or ""
    info = KESULITAN.get(jenis)

    pertanyaan_sebelumnya = sum(
        1 for r in riwayat
        if r.get("peran") == "siswa"
    )

    tingkat = tentukan_tingkat(
        pertanyaan_sebelumnya,
        int(konteks.get("salah") or 0),
        int(konteks.get("mediasi") or 0)
    )

    fase = konteks.get("fase")

    if fase not in FASE_RMT:
        fase = None

    if info is None:
        return Bimbingan(
            "lainnya",
            tingkat,
            KESULITAN_UMUM["tahap_ml"],
            KESULITAN_UMUM["beban"],
            fase
        )

    return Bimbingan(
        jenis,
        tingkat,
        info["tahap_ml"],
        info["beban"],
        fase
    )


# ---------------------------------------------------------------------
# MEMBUAT INSTRUKSI SISTEM
# ---------------------------------------------------------------------

def buat_instruksi_sistem(
    konteks: dict[str, Any],
    bimbingan: Bimbingan
) -> str:

    info = KESULITAN.get(
        bimbingan.jenis,
        KESULITAN_UMUM
    )

    rencana = []

    # Prioritas aturan fase RMT
    if bimbingan.fase:
        fungsi = konteks.get("fungsi") or []

        teks_fungsi = (
            f" ({', '.join(fungsi)})"
            if fungsi else ""
        )

        rencana.append(
            FASE_RMT[bimbingan.fase].format(
                fungsi=teks_fungsi
            )
        )

    rencana += [
        (
            f"Jenis kesulitan: {info['label']}. "
            f"Tahap Mathematical Literacy: "
            f"{bimbingan.tahap_ml}. "
            f"Beban kognitif: {bimbingan.beban}."
        ),

        f"Strategi: {info['strategi']}",

        TINGKAT_BANTUAN[bimbingan.tingkat],
    ]

    layar = []

    if konteks.get("halaman"):
        layar.append(
            f"Halaman aplikasi: {konteks['halaman']}"
        )

    if konteks.get("soal"):
        layar.append(
            "Soal/situasi yang sedang dikerjakan siswa: "
            + str(konteks["soal"])
        )

    if konteks.get("instruksi"):
        posisi = ""

        if (
            konteks.get("langkah_ke")
            and konteks.get("langkah_total")
        ):
            posisi = (
                f" (langkah {konteks['langkah_ke']} "
                f"dari {konteks['langkah_total']})"
            )

        layar.append(
            f"Langkah yang sedang dikerjakan{posisi}: "
            f"{konteks['instruksi']}"
        )

    teks = (
        INSTRUKSI_DASAR
        + "\nRencana bimbingan untuk giliran ini:\n"
        + "\n".join(f"- {r}" for r in rencana)
    )

    if layar:
        teks += (
            "\n\nKonteks layar siswa saat ini "
            "(jangan berikan jawaban akhirnya):\n"
            + "\n".join(layar)
        )

    return teks


# ---------------------------------------------------------------------
# PENYEDIA AI
# ---------------------------------------------------------------------

PESAN_DITOLAK = (
    "Maaf, aku tidak bisa membahas itu. "
    "Yuk kembali ke soal matematikanya. "
    "Bagian mana yang membuatmu bingung?"
)

STATUS_SIBUK = {429, 500, 502, 503, 504}


class AsistenGagal(Exception):
    """Pesan kesalahan aman untuk ditampilkan kepada siswa."""


def _rapikan(teks: str) -> str:
    """Membersihkan format jawaban AI."""

    teks = re.sub(
        r"\*\*(.+?)\*\*",
        r"\1",
        teks
    )

    teks = re.sub(
        r"(?m)^\s*[\*\-]\s+",
        "• ",
        teks
    )

    teks = teks.replace("*", "").replace("$", "")

    teks = re.sub(
        r"\n{3,}",
        "\n\n",
        teks
    ).strip()

    return teks[:1500]


def _kosong() -> AsistenGagal:
    return AsistenGagal(
        "Asisten belum bisa menjawab. "
        "Coba tulis pertanyaanmu dengan cara lain."
    )


class Penyedia(Protocol):
    nama: str

    def kirim(
        self,
        sistem: str,
        percakapan: list[dict[str, str]]
    ) -> str:
        ...


# ---------------------------------------------------------------------
# DEEPSEEK
# ---------------------------------------------------------------------

@dataclass
class PenyediaDeepSeek:
    """DeepSeek API dengan format OpenAI."""

    kunci: str
    model: list[str] = field(
        default_factory=lambda: ["deepseek-chat"]
    )
    url_dasar: str = "https://api.deepseek.com"
    batas_waktu: float = 30.0
    nama: str = "deepseek"

    def kirim(
        self,
        sistem: str,
        percakapan: list[dict[str, str]]
    ) -> str:

        pesan = [
            {
                "role": "system",
                "content": sistem
            }
        ] + [
            {
                "role": (
                    "user"
                    if p["peran"] == "siswa"
                    else "assistant"
                ),
                "content": p["teks"]
            }
            for p in percakapan
        ]

        for model in self.model:
            badan = {
                "model": model,
                "messages": pesan,
                "max_tokens": 700,
                "stream": False,
            }

            try:
                r = httpx.post(
                    (
                        f"{self.url_dasar.rstrip('/')}"
                        "/chat/completions"
                    ),
                    json=badan,
                    headers={
                        "Authorization": f"Bearer {self.kunci}"
                    },
                    timeout=self.batas_waktu,
                )

            except httpx.HTTPError as e:
                log.warning(
                    "DeepSeek gagal dihubungi: %s",
                    type(e).__name__
                )
                continue

            if r.status_code == 200:
                return ambil_teks_deepseek(r.json())

            log.warning(
                "DeepSeek membalas HTTP %s",
                r.status_code
            )

            if r.status_code == 402:
                raise AsistenGagal(
                    "Saldo layanan AI habis. Beri tahu gurumu."
                )

            if r.status_code in STATUS_SIBUK:
                continue

            raise AsistenGagal(
                "Asisten sedang bermasalah. "
                "Beri tahu gurumu, lalu coba lagi nanti."
            )

        raise AsistenGagal(
            "Asisten sedang sibuk. Coba lagi beberapa saat lagi."
        )


def ambil_teks_deepseek(data: dict[str, Any]) -> str:

    pilihan = (data.get("choices") or [{}])[0]

    if pilihan.get("finish_reason") == "content_filter":
        return PESAN_DITOLAK

    teks = _rapikan(
        (pilihan.get("message") or {}).get("content") or ""
    )

    if not teks:
        raise _kosong()

    return teks


# ---------------------------------------------------------------------
# GEMINI
# ---------------------------------------------------------------------

@dataclass
class PenyediaGemini:
    """Gemini API."""

    kunci: str
    model: list[str] = field(
        default_factory=lambda: ["gemini-2.5-flash"]
    )
    batas_waktu: float = 30.0
    nama: str = "gemini"

    url: str = (
        "https://generativelanguage.googleapis.com/"
        "v1beta/models/{model}:generateContent"
    )

    def kirim(
        self,
        sistem: str,
        percakapan: list[dict[str, str]]
    ) -> str:

        badan = buat_badan_gemini(
            sistem,
            percakapan
        )

        for model in self.model:
            try:
                r = httpx.post(
                    self.url.format(model=model),
                    json=badan,
                    headers={
                        "x-goog-api-key": self.kunci
                    },
                    timeout=self.batas_waktu,
                )

            except httpx.HTTPError as e:
                log.warning(
                    "Gemini gagal dihubungi: %s",
                    type(e).__name__
                )
                continue

            if r.status_code == 200:
                return ambil_teks_gemini(r.json())

            log.warning(
                "Gemini membalas HTTP %s",
                r.status_code
            )

            if r.status_code in STATUS_SIBUK:
                continue

            raise AsistenGagal(
                "Asisten sedang bermasalah. "
                "Beri tahu gurumu, lalu coba lagi nanti."
            )

        raise AsistenGagal(
            "Asisten sedang sibuk. Coba lagi beberapa saat lagi."
        )


def buat_badan_gemini(
    sistem: str,
    percakapan: list[dict[str, str]]
) -> dict[str, Any]:

    return {
        "systemInstruction": {
            "parts": [
                {"text": sistem}
            ]
        },

        "contents": [
            {
                "role": (
                    "user"
                    if p["peran"] == "siswa"
                    else "model"
                ),
                "parts": [
                    {"text": p["teks"]}
                ]
            }
            for p in percakapan
        ],

        "generationConfig": {
            "maxOutputTokens": 1024
        },
    }


def ambil_teks_gemini(data: dict[str, Any]) -> str:

    if (data.get("promptFeedback") or {}).get("blockReason"):
        return PESAN_DITOLAK

    kandidat = (data.get("candidates") or [{}])[0]

    if kandidat.get("finishReason") in {
        "SAFETY",
        "PROHIBITED_CONTENT",
        "BLOCKLIST",
        "SPII",
    }:
        return PESAN_DITOLAK

    bagian = (
        (kandidat.get("content") or {}).get("parts") or []
    )

    teks = _rapikan(
        "".join(
            p.get("text", "")
            for p in bagian
            if not p.get("thought")
        )
    )

    if not teks:
        raise _kosong()

    return teks

# ---------------------------------------------------------------------
# KLIEN AI
# ---------------------------------------------------------------------

@dataclass
class KlienAI:
    penyedia: list[Penyedia]

    @property
    def aktif(self) -> bool:
        return bool(self.penyedia)

    def tanya(
        self,
        pertanyaan: str,
        riwayat: list[dict[str, str]],
        konteks: dict[str, Any]
    ) -> str:

        bimbingan = rancang_bimbingan(
            riwayat,
            konteks
        )

        sistem = buat_instruksi_sistem(
            konteks,
            bimbingan
        )

        percakapan = list(riwayat) + [
            {
                "peran": "siswa",
                "teks": pertanyaan
            }
        ]

        kesalahan = None

        for penyedia in self.penyedia:
            try:
                return penyedia.kirim(
                    sistem,
                    percakapan
                )

            except AsistenGagal as e:
                kesalahan = e
                log.warning(
                    "Penyedia %s gagal: %s",
                    penyedia.nama,
                    str(e)
                )

        if kesalahan:
            raise kesalahan

        raise _kosong()


def buat_klien(
    urutan: list[str],
    deepseek_kunci: str = "",
    deepseek_model: list[str] | None = None,
    deepseek_url: str = "https://api.deepseek.com",
    gemini_kunci: str = "",
    gemini_model: list[str] | None = None,
) -> KlienAI:

    daftar: list[Penyedia] = []

    for nama in urutan:
        nama = nama.strip().lower()

        if nama == "deepseek" and deepseek_kunci:
            daftar.append(
                PenyediaDeepSeek(
                    kunci=deepseek_kunci,
                    model=deepseek_model or ["deepseek-chat"],
                    url_dasar=(
                        deepseek_url
                        or "https://api.deepseek.com"
                    ),
                )
            )

        elif nama == "gemini" and gemini_kunci:
            daftar.append(
                PenyediaGemini(
                    kunci=gemini_kunci,
                    model=gemini_model or ["gemini-2.5-flash"],
                )
            )

    return KlienAI(daftar)
KlienAsisten = KlienAI