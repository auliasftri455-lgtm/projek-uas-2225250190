from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FOLDER_FRONTEND = ROOT / "frontend"


def _muat_env(berkas: Path) -> None:
    """Memuat KUNCI=nilai dari backend/.env tanpa menimpa variabel lingkungan yang sudah ada.

    backend/.env berisi rahasia (kunci API) dan diabaikan git. Jangan pernah meng-commit-nya.
    """
    if not berkas.is_file():
        return
    for baris in berkas.read_text(encoding="utf-8").splitlines():
        baris = baris.strip()
        if not baris or baris.startswith("#") or "=" not in baris:
            continue
        kunci, nilai = baris.split("=", 1)
        os.environ.setdefault(kunci.strip(), nilai.strip().strip('"').strip("'"))


_muat_env(ROOT / "backend" / ".env")

DATABASE_URL = os.environ.get("KPK_DATABASE_URL", f"sqlite:///{(ROOT / 'backend' / 'data.db').as_posix()}")

# Di hosting HTTPS, set KPK_COOKIE_SECURE=1 agar cookie hanya dikirim lewat HTTPS.
COOKIE_SECURE = os.environ.get("KPK_COOKIE_SECURE", "0") == "1"
NAMA_COOKIE = "kpk_token"

# ---------------------------------------------------------------- asisten belajar AI
# Kunci hanya dibaca di server (backend/.env atau environment variable hosting). Tanpa kunci apa pun,
# asisten otomatis nonaktif dan tombolnya tidak tampil.
DEEPSEEK_API_KEY = os.environ.get("DEEPSEEK_API_KEY", "").strip()
DEEPSEEK_MODEL = [m.strip() for m in os.environ.get("DEEPSEEK_MODEL", "deepseek-flash").split(",") if m.strip()]
DEEPSEEK_BASE_URL = os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com").strip()
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = [m.strip() for m in os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite,gemini-3.8-flash").split(",") if m.strip()]
# Urutan penyedia yang dicoba. Penyedia tanpa kunci dilewati. DeepSeek adalah penyedia utama sesuai arahan dosen.
AI_PENYEDIA = [p.strip() for p in os.environ.get("AI_PENYEDIA", "deepseek,gemini").split(",") if p.strip()]
# Batas pertanyaan per siswa, untuk mengendalikan biaya dan mencegah ketergantungan.
ASISTEN_BATAS_PER_JAM = int(os.environ.get("ASISTEN_BATAS_PER_JAM", "20"))
ASISTEN_BATAS_PER_HARI = int(os.environ.get("ASISTEN_BATAS_PER_HARI", "60"))
