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
    // Create pendaftaran table (simplified)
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
    `, (err) => {
        if (err) {
            console.error('Error creating table:', err.message);
        } else {
            console.log('Pendaftaran table created successfully');
        }
    });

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
        if (err) {
            console.error('Error creating admin table:', err.message);
        } else {
            // Insert default admin if not exists
            db.get("SELECT * FROM admin WHERE username = 'admin'", (err, row) => {
                if (!row) {
                    // Default password: rohis2024
                    const hashedPassword = bcrypt.hashSync('rohis2024', 10);
                    
                    db.run(
                        "INSERT INTO admin (username, password, nama_admin) VALUES (?, ?, ?)",
                        ['admin', hashedPassword, 'Administrator ROHIS'],
                        (err) => {
                            if (!err) {
                                console.log('Default admin created');
                            }
                        }
                    );
                }
            });
        }
    });
}

// Export database
module.exports = db;
