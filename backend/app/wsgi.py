"""Titik masuk WSGI untuk hosting yang hanya mendukung WSGI (misalnya PythonAnywhere akun gratis).

FastAPI adalah aplikasi ASGI; a2wsgi membungkusnya agar bisa dijalankan server WSGI.
Lihat docs/07-DEPLOY-PYTHONANYWHERE.md.
"""

from a2wsgi import ASGIMiddleware

from .main import app

application = ASGIMiddleware(app)
