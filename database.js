// database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

// Database file path
const dbPath = path.join(__dirname, 'rohis.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initDatabase();
    }
});

// Initialize database tables
function initDatabase() {
    // Create pendaftaran table
    db.run(`
        CREATE TABLE IF NOT EXISTS pendaftaran (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nama_lengkap TEXT NOT NULL,
            nis TEXT NOT NULL,
            kelas TEXT NOT NULL,
            jenis_kelamin TEXT NOT NULL,
            no_wa TEXT NOT NULL,
            status TEXT DEFAULT 'menunggu',
            tanggal_daftar TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Create admin table
    db.run(`
        CREATE TABLE IF NOT EXISTS admin (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            nama_admin TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (!err) {
            db.get("SELECT * FROM admin WHERE username = 'admin'", (err, row) => {
                if (!row) {
                    const hashedPassword = bcrypt.hashSync('rohis2025', 10);
                    db.run(
                        "INSERT INTO admin (username, password, nama_admin) VALUES (?, ?, ?)",
                        ['admin', hashedPassword, 'Administrator RUS Islamic Youth'],
                        (err) => { if (!err) console.log('Default admin created'); }
                    );
                }
            });
        }
    });

    // Create tentang_kami table
    db.run(`
        CREATE TABLE IF NOT EXISTS tentang_kami (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL
        )
    `, (err) => {
        if (!err) {
            db.get("SELECT * FROM tentang_kami LIMIT 1", (err, row) => {
                if (!row) {
                    db.run("INSERT INTO tentang_kami (content) VALUES (?)", ["RUS Islamic Youth adalah ekstrakurikuler kerohanian Islam yang berdedikasi untuk membina karakter siswa melalui kegiatan keagamaan, sosial, dan pengembangan diri. Kami berupaya memadukan kecerdasan intelektual dengan kecerdasan spiritual."]);
                }
            });
        }
    });

    // Create program table
    db.run(`
        CREATE TABLE IF NOT EXISTS program (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            judul TEXT NOT NULL,
            deskripsi TEXT NOT NULL,
            icon TEXT NOT NULL
        )
    `, (err) => {
        if (!err) {
            db.get("SELECT * FROM program LIMIT 1", (err, row) => {
                if (!row) {
                    db.run("INSERT INTO program (judul, deskripsi, icon) VALUES (?, ?, ?)", ["Kajian Rutin", "Mengkaji tafsir Al-Quran, hadits, dan fiqih dengan pemateri kompeten untuk memperdalam wawasan keislaman.", "fas fa-book-open"]);
                    db.run("INSERT INTO program (judul, deskripsi, icon) VALUES (?, ?, ?)", ["Bakti Sosial", "Program kepedulian masyarakat, penggalangan dana, dan berbagi dengan sesama yang membutuhkan.", "fas fa-hands-holding-child"]);
                    db.run("INSERT INTO program (judul, deskripsi, icon) VALUES (?, ?, ?)", ["Diklat Kepemimpinan", "Pelatihan leadership dan manajemen organisasi untuk mencetak kader pemimpin masa depan umat.", "fas fa-users-viewfinder"]);
                }
            });
        }
    });

    // Create jadwal_kegiatan table
    db.run(`
        CREATE TABLE IF NOT EXISTS jadwal_kegiatan (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nama_kegiatan TEXT NOT NULL,
            lokasi TEXT NOT NULL,
            waktu TEXT NOT NULL
        )
    `, (err) => {
        if (!err) {
            db.get("SELECT * FROM jadwal_kegiatan LIMIT 1", (err, row) => {
                if (!row) {
                    db.run("INSERT INTO jadwal_kegiatan (nama_kegiatan, lokasi, waktu) VALUES (?, ?, ?)", ["Kajian Rutin (KAMIS)", "Ruang Sculpting", "Kamis, 15:30"]);
                    db.run("INSERT INTO jadwal_kegiatan (nama_kegiatan, lokasi, waktu) VALUES (?, ?, ?)", ["Tahsin & Tahfidz", "Ruang Kelas XI IPA 1", "Ahad, 08:00"]);
                }
            });
        }
    });

    // Create galeri table
    db.run(`
        CREATE TABLE IF NOT EXISTS galeri (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            image_url TEXT NOT NULL
        )
    `, (err) => {
        if (!err) {
            db.get("SELECT * FROM galeri LIMIT 1", (err, row) => {
                if (!row) {
                    db.run("INSERT INTO galeri (image_url) VALUES (?)", ["https://images.unsplash.com/photo-1594901768822-b51f0c2e6424?q=80&w=600&auto=format&fit=crop"]);
                    db.run("INSERT INTO galeri (image_url) VALUES (?)", ["https://images.unsplash.com/photo-1564769662533-4f00a87b4056?q=80&w=600&auto=format&fit=crop"]);
                    db.run("INSERT INTO galeri (image_url) VALUES (?)", ["https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=600&auto=format&fit=crop"]);
                }
            });
        }
    });
}

// Export database
module.exports = db;
