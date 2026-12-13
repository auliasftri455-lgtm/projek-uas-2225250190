"""Mengecek apakah asisten AI dapat menghubungi penyedia AI (DeepSeek/Gemini) dari server ini.

Pemakaian (dari folder backend, dengan virtualenv aktif):  python cek_asisten.py
Kunci dibaca dari backend/.env atau environment variable, dan tidak pernah dicetak.
"""

import os
import sys

from app import config
from app.core.asisten import AsistenGagal, buat_klien

print(f"Urutan penyedia : {', '.join(config.AI_PENYEDIA)}")
print(f"Kunci DeepSeek  : {'ya' if config.DEEPSEEK_API_KEY else 'tidak'}  (model: {', '.join(config.DEEPSEEK_MODEL)})")
print(f"Kunci Gemini    : {'ya' if config.GEMINI_API_KEY else 'tidak'}  (model: {', '.join(config.GEMINI_MODEL)})")
proxy = os.environ.get("https_proxy") or os.environ.get("HTTPS_PROXY")
print(f"Proxy HTTPS     : {proxy or '(tidak ada)'}")

klien = buat_klien(
    config.AI_PENYEDIA,
    deepseek_kunci=config.DEEPSEEK_API_KEY,
    deepseek_model=config.DEEPSEEK_MODEL,
    deepseek_url=config.DEEPSEEK_BASE_URL,
    gemini_kunci=config.GEMINI_API_KEY,
    gemini_model=config.GEMINI_MODEL,
)
if not klien.aktif:
    sys.exit("Isi DEEPSEEK_API_KEY (atau GEMINI_API_KEY) di backend/.env terlebih dahulu.")

konteks = {"halaman": "cek", "kesulitan": "memilih_strategi", "fase": 3}
for p in klien.penyedia:
    try:
        jawaban = type(klien)([p]).tanya("Aku tidak tahu harus pakai cara apa untuk KPK dari 4 dan 10.", [], konteks)
        print(f"\nBERHASIL ({p.nama}). Contoh jawaban asisten:\n{jawaban}")
    except AsistenGagal as e:
        print(f"\nGAGAL ({p.nama}): {e}  (lihat pesan peringatan di atas untuk kode HTTP)")
