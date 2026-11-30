"""Titik masuk WSGI (dipakai di PythonAnywhere) harus menyajikan API dan frontend."""

import io
import json
from wsgiref.util import setup_testing_defaults

import pytest

pytest.importorskip("a2wsgi")


def panggil(path):
    from app.wsgi import application

    environ = {}
    setup_testing_defaults(environ)
    environ.update({"PATH_INFO": path, "REQUEST_METHOD": "GET", "wsgi.input": io.BytesIO(b"")})
    status = {}

    def start_response(s, headers, exc_info=None):
        status["kode"] = int(s.split()[0])
        status["jenis"] = dict(headers).get("content-type", "")

    isi = b"".join(application(environ, start_response))
    return status["kode"], status["jenis"], isi


def test_api_dan_frontend_lewat_wsgi():
    kode, jenis, isi = panggil("/api/asisten/status")
    assert kode == 200 and "aktif" in json.loads(isi)
    kode, jenis, isi = panggil("/")
    assert kode == 200 and jenis.startswith("text/html") and b"KPK Langkah demi Langkah" in isi
    kode, jenis, _ = panggil("/sw.js")
    assert kode == 200 and "javascript" in jenis
