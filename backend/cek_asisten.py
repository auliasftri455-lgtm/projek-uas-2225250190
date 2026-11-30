"""Mengecek apakah asisten AI dapat menghubungi Gemini dari server ini.

Pemakaian (dari folder backend, dengan virtualenv aktif):  python cek_asisten.py
Kunci dibaca dari backend/.env atau environment variable GEMINI_API_KEY, dan tidak pernah dicetak.
"""

import os
import sys

from app import config
from app.core.asisten import AsistenGagal, KlienAsisten

print(f"Kunci terpasang : {'ya' if config.GEMINI_API_KEY else 'TIDAK'}")
print(f"Model           : {', '.join(config.GEMINI_MODEL)}")
proxy = os.environ.get("https_proxy") or os.environ.get("HTTPS_PROXY")
print(f"Proxy HTTPS     : {proxy or '(tidak ada)'}")
if not config.GEMINI_API_KEY:
    sys.exit("Isi GEMINI_API_KEY di backend/.env terlebih dahulu.")

klien = KlienAsisten(kunci=config.GEMINI_API_KEY, model=config.GEMINI_MODEL)
try:
    jawaban = klien.tanya("Aku bingung mencari KPK dari 4 dan 10.", [], {"halaman": "cek"})
except AsistenGagal as e:
    sys.exit(f"GAGAL: {e}  (lihat pesan peringatan di atas untuk kode HTTP)")
print(f"BERHASIL. Contoh jawaban asisten:\n{jawaban}")
