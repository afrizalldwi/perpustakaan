// ==================== KONFIGURASI API ====================
const API = {
    buku: 'http://localhost:5000/api/buku',
    anggota: 'http://localhost:5000/api/anggota',
    pinjam: 'http://localhost:5000/api/pinjam',
    kembali: 'http://localhost:5000/api/kembali',
    riwayat: 'http://localhost:5000/api/riwayat',
    stats: 'http://localhost:5000/api/stats'
};

// ==================== UTILITY ====================
function formatTanggal(tgl) {
    if (!tgl) return '-';
    const d = new Date(tgl);
    return d.toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' });
}

function rupiah(n) {
    return 'Rp' + Number(n || 0).toLocaleString('id-ID');
}

async function fetchAPI(url, method = 'GET', data = null) {
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if (data) opts.body = JSON.stringify(data);
    try {
        const res = await fetch(url, opts);
        return await res.json();
    } catch (e) {
        console.error('Fetch error:', e);
        return { success: false, message: 'Gagal terhubung ke server' };
    }
}

// ==================== MODAL ====================
function bukaModal(id) {
    document.getElementById(id).classList.add('show');
}

function tutupModal(id) {
    document.getElementById(id).classList.remove('show');
}

// Tutup modal saat klik backdrop
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('show')) {
        e.target.classList.remove('show');
    }
});

// Tutup nav mobile saat klik di luar
document.addEventListener('click', function(e) {
    var nav = document.querySelector('nav');
    var toggle = document.querySelector('.menu-toggle');
    if (nav && nav.classList.contains('show') && !nav.contains(e.target) && e.target !== toggle) {
        nav.classList.remove('show');
    }
});

// ==================== BERANDA (STATS) ====================
async function loadStats() {
    const res = await fetchAPI(API.stats);
    if (res.success && res.data) {
        document.getElementById('totalBuku').textContent = res.data.total_buku ?? 0;
        document.getElementById('totalAnggota').textContent = res.data.total_anggota ?? 0;
        document.getElementById('totalDipinjam').textContent = res.data.total_dipinjam ?? 0;
        document.getElementById('totalTransaksi').textContent = res.data.total_transaksi ?? 0;
    }
}

// ==================== BUKU ====================
let daftarBuku = [];

function renderBuku(list) {
    const tbody = document.getElementById('tableBuku');
    const empty = document.getElementById('emptyBuku');
    if (!list || list.length === 0) {
        tbody.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';
    tbody.innerHTML = list.map(b => `
        <tr>
            <td>${b.id_buku}</td>
            <td class="truncate"><strong>${b.judul}</strong></td>
            <td class="truncate">${b.penulis}</td>
            <td class="truncate">${b.penerbit}</td>
            <td>${b.tahun}</td>
            <td>${b.stok}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editBuku(${b.id_buku})">✏️</button>
                <button class="btn btn-sm btn-danger" onclick="hapusBuku(${b.id_buku})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

async function loadBuku() {
    const data = await fetchAPI(API.buku);
    if (data.success) {
        daftarBuku = data.data || [];
        renderBuku(daftarBuku);
    }
}

function cariBuku() {
    const q = (document.getElementById('searchBuku').value || '').toLowerCase();
    if (!q) return renderBuku(daftarBuku);
    const filtered = daftarBuku.filter(b =>
        b.judul.toLowerCase().includes(q) || b.penulis.toLowerCase().includes(q)
    );
    renderBuku(filtered);
}

function bukaModalBuku() {
    document.getElementById('judulModalBuku').textContent = 'Tambah Buku';
    document.getElementById('editIdBuku').value = '';
    document.getElementById('judul').value = '';
    document.getElementById('penulis').value = '';
    document.getElementById('penerbit').value = '';
    document.getElementById('tahun').value = '';
    document.getElementById('stok').value = '';
    bukaModal('modalBuku');
}

function editBuku(id) {
    const b = daftarBuku.find(x => x.id_buku === id);
    if (!b) return;
    document.getElementById('judulModalBuku').textContent = 'Edit Buku';
    document.getElementById('editIdBuku').value = b.id_buku;
    document.getElementById('judul').value = b.judul;
    document.getElementById('penulis').value = b.penulis;
    document.getElementById('penerbit').value = b.penerbit;
    document.getElementById('tahun').value = b.tahun;
    document.getElementById('stok').value = b.stok;
    bukaModal('modalBuku');
}

async function simpanBuku() {
    const id = document.getElementById('editIdBuku').value;
    const data = {
        judul: document.getElementById('judul').value,
        penulis: document.getElementById('penulis').value,
        penerbit: document.getElementById('penerbit').value,
        tahun: parseInt(document.getElementById('tahun').value),
        stok: parseInt(document.getElementById('stok').value)
    };
    const url = id ? `${API.buku}/${id}` : API.buku;
    const method = id ? 'PUT' : 'POST';
    const res = await fetchAPI(url, method, data);
    if (res.success) {
        tutupModal('modalBuku');
        loadBuku();
    }
}

async function hapusBuku(id) {
    if (!confirm('Yakin ingin menghapus buku ini?')) return;
    const res = await fetchAPI(`${API.buku}/${id}`, 'DELETE');
    if (res.success) loadBuku();
}

// ==================== ANGGOTA ====================
let daftarAnggota = [];

function renderAnggota(list) {
    const tbody = document.getElementById('tableAnggota');
    const empty = document.getElementById('emptyAnggota');
    if (!list || list.length === 0) {
        tbody.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';
    tbody.innerHTML = list.map(a => `
        <tr>
            <td>${a.id_anggota}</td>
            <td class="truncate"><strong>${a.nama}</strong></td>
            <td class="truncate">${a.no_telepon || '-'}</td>
            <td class="truncate">${a.email || '-'}</td>
            <td class="truncate-wide">${a.alamat || '-'}</td>
            <td>${formatTanggal(a.tgl_daftar)}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editAnggota(${a.id_anggota})">✏️</button>
                <button class="btn btn-sm btn-danger" onclick="hapusAnggota(${a.id_anggota})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

async function loadAnggota() {
    const data = await fetchAPI(API.anggota);
    if (data.success) {
        daftarAnggota = data.data || [];
        renderAnggota(daftarAnggota);
    }
}

function bukaModalAnggota() {
    document.getElementById('judulModalAnggota').textContent = 'Tambah Anggota';
    document.getElementById('editIdAnggota').value = '';
    document.getElementById('nama').value = '';
    document.getElementById('noTelepon').value = '';
    document.getElementById('email').value = '';
    document.getElementById('alamat').value = '';
    bukaModal('modalAnggota');
}

function editAnggota(id) {
    const a = daftarAnggota.find(x => x.id_anggota === id);
    if (!a) return;
    document.getElementById('judulModalAnggota').textContent = 'Edit Anggota';
    document.getElementById('editIdAnggota').value = a.id_anggota;
    document.getElementById('nama').value = a.nama;
    document.getElementById('noTelepon').value = a.no_telepon || '';
    document.getElementById('email').value = a.email || '';
    document.getElementById('alamat').value = a.alamat || '';
    bukaModal('modalAnggota');
}

async function simpanAnggota() {
    const id = document.getElementById('editIdAnggota').value;
    const data = {
        nama: document.getElementById('nama').value,
        no_telepon: document.getElementById('noTelepon').value,
        email: document.getElementById('email').value,
        alamat: document.getElementById('alamat').value
    };
    const url = id ? `${API.anggota}/${id}` : API.anggota;
    const method = id ? 'PUT' : 'POST';
    const res = await fetchAPI(url, method, data);
    if (res.success) {
        tutupModal('modalAnggota');
        loadAnggota();
    }
}

async function hapusAnggota(id) {
    if (!confirm('Yakin ingin menghapus anggota ini?')) return;
    const res = await fetchAPI(`${API.anggota}/${id}`, 'DELETE');
    if (res.success) loadAnggota();
}

// ==================== PEMINJAMAN ====================
async function loadSelectBuku() {
    const data = await fetchAPI(API.buku);
    const sel = document.getElementById('idBuku');
    if (data.success) {
        sel.innerHTML = '<option value="">-- Pilih Buku --</option>' +
            (data.data || []).map(b => `<option value="${b.id_buku}">${b.judul} (stok: ${b.stok})</option>`).join('');
    }
}

async function loadSelectAnggota() {
    const data = await fetchAPI(API.anggota);
    const sel = document.getElementById('idAnggota');
    if (data.success) {
        sel.innerHTML = '<option value="">-- Pilih Anggota --</option>' +
            (data.data || []).map(a => `<option value="${a.id_anggota}">${a.nama}</option>`).join('');
    }
}

async function simpanPeminjaman() {
    const data = {
        id_buku: parseInt(document.getElementById('idBuku').value),
        id_anggota: parseInt(document.getElementById('idAnggota').value),
        tgl_pinjam: document.getElementById('tglPinjam').value,
        tgl_jatuh_tempo: document.getElementById('tglJatuhTempo').value
    };
    if (!data.id_buku || !data.id_anggota || !data.tgl_pinjam || !data.tgl_jatuh_tempo) {
        alert('Semua field harus diisi!');
        return;
    }
    const res = await fetchAPI(API.pinjam, 'POST', data);
    if (res.success) {
        alert('Peminjaman berhasil disimpan!');
        loadSelectBuku();
    }
}

async function kembalikanBuku() {
    const data = {
        id_pinjam: parseInt(document.getElementById('idPinjamKembali').value),
        tgl_kembali: document.getElementById('tglKembali').value
    };
    if (!data.id_pinjam || !data.tgl_kembali) {
        alert('Semua field harus diisi!');
        return;
    }
    const res = await fetchAPI(API.kembali, 'POST', data);
    if (res.success) {
        alert('Buku berhasil dikembalikan!');
        document.getElementById('idPinjamKembali').value = '';
        document.getElementById('tglKembali').value = '';
    }
}

// ==================== RIWAYAT ====================
let daftarRiwayat = [];

function renderRiwayat(list) {
    const tbody = document.getElementById('tableRiwayat');
    const empty = document.getElementById('emptyRiwayat');
    if (!list || list.length === 0) {
        tbody.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';
    tbody.innerHTML = list.map(r => {
        const statusClass = r.status === 'dipinjam' ? 'badge-dipinjam' : 'badge-dikembalikan';
        const dendaClass = (r.denda || 0) > 0 ? 'denda-positif' : 'denda-nol';
        return `
            <tr>
                <td>${r.id_pinjam}</td>
                <td class="truncate">${r.judul_buku || '-'}</td>
                <td class="truncate">${r.nama_anggota || '-'}</td>
                <td>${formatTanggal(r.tgl_pinjam)}</td>
                <td>${formatTanggal(r.tgl_jatuh_tempo)}</td>
                <td>${formatTanggal(r.tgl_kembali)}</td>
                <td class="${dendaClass}">${(r.denda || 0) > 0 ? rupiah(r.denda) : '-'}</td>
                <td><span class="badge ${statusClass}">${r.status}</span></td>
            </tr>
        `;
    }).join('');
}

async function loadRiwayat() {
    const data = await fetchAPI(API.riwayat);
    if (data.success) {
        daftarRiwayat = data.data || [];
        renderRiwayat(daftarRiwayat);
        loadFilterAnggota();
    }
}

async function loadFilterAnggota() {
    const data = await fetchAPI(API.anggota);
    const sel = document.getElementById('filterAnggota');
    if (data.success) {
        sel.innerHTML = '<option value="">Semua Anggota</option>' +
            (data.data || []).map(a => `<option value="${a.id_anggota}">${a.nama}</option>`).join('');
    }
}

function filterRiwayat() {
    const idAnggota = document.getElementById('filterAnggota').value;
    const status = document.getElementById('filterStatus').value;
    let filtered = [...daftarRiwayat];
    if (idAnggota) filtered = filtered.filter(r => r.id_anggota == idAnggota);
    if (status) filtered = filtered.filter(r => r.status === status);
    renderRiwayat(filtered);
}

function resetFilter() {
    document.getElementById('filterAnggota').value = '';
    document.getElementById('filterStatus').value = '';
    renderRiwayat(daftarRiwayat);
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', function() {
    const path = window.location.pathname;

    if (path.includes('index') || path === '/' || path.endsWith('perpustakaan/') || path.endsWith('perpustakaan')) {
        loadStats();
    }

    if (path.includes('buku')) {
        loadBuku();
    }

    if (path.includes('anggota')) {
        loadAnggota();
    }

    if (path.includes('pinjam')) {
        loadSelectBuku();
        loadSelectAnggota();
        // Set default dates
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('tglPinjam').value = today;
        const due = new Date();
        due.setDate(due.getDate() + 7);
        document.getElementById('tglJatuhTempo').value = due.toISOString().split('T')[0];
        document.getElementById('tglKembali').value = today;
    }

    if (path.includes('riwayat')) {
        loadRiwayat();
    }
});
