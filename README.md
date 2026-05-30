# 📚 Library Management System (Sistem Informasi Perpustakaan)

A web-based library management system with a **Neubrutalism** UI design. Built with Flask (Python) for the backend API and vanilla HTML/CSS/JavaScript for the frontend.

## Tech Stack

| Layer         | Technology                        |
|---------------|-----------------------------------|
| Backend       | Python Flask (REST API)           |
| Frontend      | HTML + CSS (Neubrutalism)         |
| Client Logic  | JavaScript (Vanilla)              |
| Database      | MySQL                             |
| DB Server     | Laragon (recommended) / XAMPP     |

## Features

- **Book Management** — Add, view, edit, delete books
- **Member Management** — Add, view, edit, delete library members
- **Borrowing** — Borrow books with automatic stock deduction
- **Returning** — Return books with late fee calculation (Rp 1.000/day)
- **History** — View all borrowing history with member & status filters
- **Search** — Search books by title or author
- **Dashboard** — Real-time stats (total books, members, active loans)

## Screenshots

| Page | Preview |
|------|---------|
| Dashboard | Stats cards + quick menu + guide |
| Books | Table with search, add/edit modal |
| Members | Table with add/edit modal |
| Borrow/Return | Forms with book & member selectors |
| History | Filterable transaction log |

## Project Structure

```
perpustakaan/
├── index.html           # Dashboard
├── buku.html            # Book management
├── anggota.html         # Member management
├── pinjam.html          # Borrowing & returning
├── riwayat.html         # Borrowing history
├── css/
│   └── style.css        # Neubrutalism stylesheet
├── js/
│   └── main.js          # Frontend logic (fetch API)
├── app.py               # Flask server + REST API
├── requirements.txt     # Python dependencies
└── README.md
```

## Database Schema

### `buku`
| Column   | Type         | Description      |
|----------|-------------|------------------|
| id_buku  | INT (PK, AI) | Book ID          |
| judul    | VARCHAR(255) | Title            |
| penulis  | VARCHAR(255) | Author           |
| penerbit | VARCHAR(255) | Publisher        |
| tahun    | YEAR         | Publication year |
| stok     | INT          | Available stock  |

### `anggota`
| Column     | Type         | Description        |
|-----------|-------------|--------------------|
| id_anggota | INT (PK, AI) | Member ID          |
| nama       | VARCHAR(255) | Full name          |
| no_telepon | VARCHAR(20)  | Phone number       |
| email      | VARCHAR(255) | Email              |
| alamat     | TEXT         | Address            |
| tgl_daftar | DATE         | Registration date  |

### `peminjaman`
| Column         | Type         | Description              |
|---------------|-------------|--------------------------|
| id_pinjam      | INT (PK, AI) | Loan ID                  |
| id_buku        | INT (FK)     | Borrowed book            |
| id_anggota     | INT (FK)     | Borrowing member         |
| tgl_pinjam     | DATE         | Borrow date              |
| tgl_jatuh_tempo| DATE         | Due date                 |
| status         | ENUM         | 'dipinjam' / 'dikembalikan' |

### `pengembalian`
| Column     | Type         | Description                |
|-----------|-------------|----------------------------|
| id_kembali | INT (PK, AI) | Return ID                  |
| id_pinjam  | INT (FK, UQ) | Related loan               |
| tgl_kembali| DATE         | Return date                |
| denda      | DECIMAL(10,2)| Late fee (0 if on time)    |

## Setup

### 1. Database (Laragon)

1. Open Laragon → Start MySQL
2. Open phpMyAdmin / HeidiSQL
3. Create database `perpustakaan`
4. Run:

```sql
CREATE TABLE buku (
    id_buku INT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(255) NOT NULL,
    penulis VARCHAR(255) NOT NULL,
    penerbit VARCHAR(255) NOT NULL,
    tahun YEAR NOT NULL,
    stok INT NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE anggota (
    id_anggota INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(255) NOT NULL,
    no_telepon VARCHAR(20),
    email VARCHAR(255),
    alamat TEXT,
    tgl_daftar DATE NOT NULL DEFAULT (CURRENT_DATE)
) ENGINE=InnoDB;

CREATE TABLE peminjaman (
    id_pinjam INT AUTO_INCREMENT PRIMARY KEY,
    id_buku INT NOT NULL,
    id_anggota INT NOT NULL,
    tgl_pinjam DATE NOT NULL,
    tgl_jatuh_tempo DATE NOT NULL,
    status ENUM('dipinjam', 'dikembalikan') NOT NULL DEFAULT 'dipinjam',
    FOREIGN KEY (id_buku) REFERENCES buku(id_buku) ON DELETE CASCADE,
    FOREIGN KEY (id_anggota) REFERENCES anggota(id_anggota) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE pengembalian (
    id_kembali INT AUTO_INCREMENT PRIMARY KEY,
    id_pinjam INT NOT NULL UNIQUE,
    tgl_kembali DATE NOT NULL,
    denda DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (id_pinjam) REFERENCES peminjaman(id_pinjam) ON DELETE CASCADE
) ENGINE=InnoDB;
```

### 2. Python Setup

```bash
cd perpustakaan
pip install -r requirements.txt
```

### 3. Configure Database

Edit `DB_CONFIG` in `app.py`:

```python
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',        # your MySQL username
    'password': '',        # your MySQL password
    'database': 'perpustakaan'
}
```

### 4. Run

```bash
python app.py
```

Open `http://localhost:5000` in your browser.

## API Endpoints

| Method | Endpoint               | Description            |
|--------|------------------------|------------------------|
| GET    | `/api/stats`           | Dashboard statistics   |
| GET    | `/api/buku`            | List all books         |
| POST   | `/api/buku`            | Add a book             |
| PUT    | `/api/buku/<id>`       | Update a book          |
| DELETE | `/api/buku/<id>`       | Delete a book          |
| GET    | `/api/anggota`         | List all members       |
| POST   | `/api/anggota`         | Add a member           |
| PUT    | `/api/anggota/<id>`    | Update a member        |
| DELETE | `/api/anggota/<id>`    | Delete a member        |
| POST   | `/api/pinjam`          | Borrow a book          |
| POST   | `/api/kembali`         | Return a book          |
| GET    | `/api/riwayat`         | Get borrowing history  |

## Design

**Neubrutalism** style features:
- Thick black borders (`3px solid #1a1a1a`)
- No rounded corners
- Offset box shadows (`6px 6px 0 #000`)
- Bold typography, uppercase labels
- Vibrant flat colors (emerald, teal, coral, purple)
- High contrast throughout
