from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from datetime import date
import mysql.connector
import os

app = Flask(__name__)
CORS(app)

BASE = os.path.dirname(os.path.abspath(__file__))
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'perpustakaan'
}


def get_db():
    return mysql.connector.connect(**DB_CONFIG)


def parse_date(val):
    if isinstance(val, date):
        return val.isoformat()
    return val


def success(data=None, msg='Berhasil'):
    return jsonify({'success': True, 'message': msg, 'data': data})


def error(msg='Terjadi kesalahan', code=400):
    return jsonify({'success': False, 'message': msg}), code


# ── Serve Frontend ──

@app.route('/')
def index():
    return send_from_directory(BASE, 'index.html')


@app.route('/<path:filename>')
def static_files(filename):
    return send_from_directory(BASE, filename)


# ══════════════════════════════════════════
#  API STATS
# ══════════════════════════════════════════

@app.route('/api/stats')
def api_stats():
    db = get_db()
    cur = db.cursor()
    cur.execute("SELECT COUNT(*) FROM buku")
    total_buku = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM anggota")
    total_anggota = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM peminjaman WHERE status = 'dipinjam'")
    total_dipinjam = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM peminjaman")
    total_transaksi = cur.fetchone()[0]
    cur.close()
    db.close()
    return success({
        'total_buku': total_buku,
        'total_anggota': total_anggota,
        'total_dipinjam': total_dipinjam,
        'total_transaksi': total_transaksi
    })


# ══════════════════════════════════════════
#  API BUKU
# ══════════════════════════════════════════

@app.route('/api/buku', methods=['GET', 'POST'])
def api_buku():
    db = get_db()
    cur = db.cursor(dictionary=True)

    if request.method == 'GET':
        cur.execute("SELECT * FROM buku ORDER BY id_buku DESC")
        rows = cur.fetchall()
        cur.close()
        db.close()
        return success(rows)

    data = request.get_json()
    if not all(k in data for k in ('judul', 'penulis', 'penerbit', 'tahun', 'stok')):
        return error('Semua field harus diisi')

    cur.execute(
        "INSERT INTO buku (judul, penulis, penerbit, tahun, stok) VALUES (%s, %s, %s, %s, %s)",
        (data['judul'], data['penulis'], data['penerbit'], data['tahun'], data['stok'])
    )
    db.commit()
    cur.close()
    db.close()
    return success(msg='Buku berhasil ditambahkan')


@app.route('/api/buku/<int:id_buku>', methods=['PUT', 'DELETE'])
def api_buku_detail(id_buku):
    db = get_db()
    cur = db.cursor(dictionary=True)

    if request.method == 'PUT':
        data = request.get_json()
        cur.execute(
            "UPDATE buku SET judul=%s, penulis=%s, penerbit=%s, tahun=%s, stok=%s WHERE id_buku=%s",
            (data['judul'], data['penulis'], data['penerbit'], data['tahun'], data['stok'], id_buku)
        )
        db.commit()
        cur.close()
        db.close()
        return success(msg='Buku berhasil diperbarui')

    cur.execute("DELETE FROM buku WHERE id_buku=%s", (id_buku,))
    db.commit()
    cur.close()
    db.close()
    return success(msg='Buku berhasil dihapus')


# ══════════════════════════════════════════
#  API ANGGOTA
# ══════════════════════════════════════════

@app.route('/api/anggota', methods=['GET', 'POST'])
def api_anggota():
    db = get_db()
    cur = db.cursor(dictionary=True)

    if request.method == 'GET':
        cur.execute("SELECT * FROM anggota ORDER BY id_anggota DESC")
        rows = cur.fetchall()
        cur.close()
        db.close()
        return success(rows)

    data = request.get_json()
    if not data.get('nama'):
        return error('Nama harus diisi')

    cur.execute(
        "INSERT INTO anggota (nama, no_telepon, email, alamat, tgl_daftar) VALUES (%s, %s, %s, %s, CURDATE())",
        (data['nama'], data.get('no_telepon', ''), data.get('email', ''), data.get('alamat', ''))
    )
    db.commit()
    cur.close()
    db.close()
    return success(msg='Anggota berhasil ditambahkan')


@app.route('/api/anggota/<int:id_anggota>', methods=['PUT', 'DELETE'])
def api_anggota_detail(id_anggota):
    db = get_db()
    cur = db.cursor(dictionary=True)

    if request.method == 'PUT':
        data = request.get_json()
        cur.execute(
            "UPDATE anggota SET nama=%s, no_telepon=%s, email=%s, alamat=%s WHERE id_anggota=%s",
            (data['nama'], data.get('no_telepon', ''), data.get('email', ''), data.get('alamat', ''), id_anggota)
        )
        db.commit()
        cur.close()
        db.close()
        return success(msg='Anggota berhasil diperbarui')

    cur.execute("DELETE FROM anggota WHERE id_anggota=%s", (id_anggota,))
    db.commit()
    cur.close()
    db.close()
    return success(msg='Anggota berhasil dihapus')


# ══════════════════════════════════════════
#  API PEMINJAMAN
# ══════════════════════════════════════════

@app.route('/api/pinjam', methods=['POST'])
def api_pinjam():
    data = request.get_json()
    if not all(k in data for k in ('id_buku', 'id_anggota', 'tgl_pinjam', 'tgl_jatuh_tempo')):
        return error('Semua field harus diisi')

    db = get_db()
    cur = db.cursor(dictionary=True)

    cur.execute("SELECT stok FROM buku WHERE id_buku=%s", (data['id_buku'],))
    buku = cur.fetchone()
    if not buku:
        cur.close()
        db.close()
        return error('Buku tidak ditemukan', 404)
    if buku['stok'] < 1:
        cur.close()
        db.close()
        return error('Stok buku habis')

    cur.execute(
        "INSERT INTO peminjaman (id_buku, id_anggota, tgl_pinjam, tgl_jatuh_tempo) VALUES (%s, %s, %s, %s)",
        (data['id_buku'], data['id_anggota'], data['tgl_pinjam'], data['tgl_jatuh_tempo'])
    )
    cur.execute("UPDATE buku SET stok = stok - 1 WHERE id_buku=%s", (data['id_buku'],))
    db.commit()
    cur.close()
    db.close()
    return success(msg='Peminjaman berhasil disimpan')


# ══════════════════════════════════════════
#  API PENGEMBALIAN
# ══════════════════════════════════════════

@app.route('/api/kembali', methods=['POST'])
def api_kembali():
    data = request.get_json()
    if not all(k in data for k in ('id_pinjam', 'tgl_kembali')):
        return error('Semua field harus diisi')

    db = get_db()
    cur = db.cursor(dictionary=True)

    cur.execute("SELECT * FROM peminjaman WHERE id_pinjam=%s", (data['id_pinjam'],))
    pinjam = cur.fetchone()
    if not pinjam:
        cur.close()
        db.close()
        return error('Peminjaman tidak ditemukan', 404)
    if pinjam['status'] == 'dikembalikan':
        cur.close()
        db.close()
        return error('Buku sudah dikembalikan')

    denda = 0
    if data['tgl_kembali'] > pinjam['tgl_jatuh_tempo'].isoformat():
        telat = (date.fromisoformat(data['tgl_kembali']) - pinjam['tgl_jatuh_tempo']).days
        denda = telat * 1000

    cur.execute(
        "INSERT INTO pengembalian (id_pinjam, tgl_kembali, denda) VALUES (%s, %s, %s)",
        (data['id_pinjam'], data['tgl_kembali'], denda)
    )
    cur.execute("UPDATE peminjaman SET status='dikembalikan' WHERE id_pinjam=%s", (data['id_pinjam'],))
    cur.execute("UPDATE buku SET stok = stok + 1 WHERE id_buku=%s", (pinjam['id_buku'],))
    db.commit()
    cur.close()
    db.close()
    return success(msg='Buku berhasil dikembalikan', data={'denda': denda})


# ══════════════════════════════════════════
#  API RIWAYAT
# ══════════════════════════════════════════

@app.route('/api/riwayat')
def api_riwayat():
    db = get_db()
    cur = db.cursor(dictionary=True)
    cur.execute("""
        SELECT
            p.id_pinjam,
            p.id_buku,
            p.id_anggota,
            p.tgl_pinjam,
            p.tgl_jatuh_tempo,
            p.status,
            b.judul AS judul_buku,
            a.nama AS nama_anggota,
            pk.tgl_kembali,
            COALESCE(pk.denda, 0) AS denda
        FROM peminjaman p
        LEFT JOIN buku b ON p.id_buku = b.id_buku
        LEFT JOIN anggota a ON p.id_anggota = a.id_anggota
        LEFT JOIN pengembalian pk ON p.id_pinjam = pk.id_pinjam
        ORDER BY p.id_pinjam DESC
    """)
    rows = cur.fetchall()
    for r in rows:
        r['tgl_pinjam'] = parse_date(r['tgl_pinjam'])
        r['tgl_jatuh_tempo'] = parse_date(r['tgl_jatuh_tempo'])
        r['tgl_kembali'] = parse_date(r['tgl_kembali']) if r['tgl_kembali'] else None
        r['denda'] = float(r['denda'])
    cur.close()
    db.close()
    return success(rows)


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
