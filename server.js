const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// ==================== API ROUTES ====================

// GET - Ambil semua pendaftar
app.get('/api/pendaftar', (req, res) => {
    const query = 'SELECT * FROM pendaftaran ORDER BY created_at DESC';
    
    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, data: rows });
    });
});

// GET - Ambil pandidat berdasarkan ID
app.get('/api/pendaftar/:id', (req, res) => {
    const query = 'SELECT * FROM pendaftaran WHERE id = ?';
    
    db.get(query, [req.params.id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Pendaftaran tidak ditemukan' });
            return;
        }
        res.json({ success: true, data: row });
    });
});

// POST - Tambah pendaftar baru
app.post('/api/pendaftar', (req, res) => {
    const {
        nama_lengkap,
        nis,
        kelas,
        jenis_kelamin,
        no_wa
    } = req.body;

    // Validation
    if (!nama_lengkap || !nis || !kelas || !jenis_kelamin || !no_wa) {
        res.status(400).json({ 
            success: false, 
            error: 'Mohon lengkapi semua data yang wajib diisi!' 
        });
        return;
    }

    const tanggal_daftar = new Date().toLocaleString('id-ID');
    const query = `
        INSERT INTO pendaftaran (
            nama_lengkap, nis, kelas, jenis_kelamin, no_wa, tanggal_daftar
        ) VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.run(query, [
        nama_lengkap, nis, kelas, jenis_kelamin, no_wa, tanggal_daftar
    ], function(err) {
        if (err) {
            res.status(500).json({ success: false, error: err.message });
            return;
        }
        
        res.json({ 
            success: true, 
            message: 'Pendaftaran berhasil!',
            data: { id: this.lastID }
        });
    });
});

// PUT - Update status pendaftar (admin)
app.put('/api/pendaftar/:id/status', (req, res) => {
    const { status } = req.body;
    
    if (!status) {
        res.status(400).json({ success: false, error: 'Status diperlukan' });
        return;
    }

    const query = 'UPDATE pendaftaran SET status = ? WHERE id = ?';
    
    db.run(query, [status, req.params.id], function(err) {
        if (err) {
            res.status(500).json({ success: false, error: err.message });
            return;
        }
        
        if (this.changes === 0) {
            res.status(404).json({ success: false, error: 'Pendaftaran tidak ditemukan' });
            return;
        }
        
        res.json({ success: true, message: 'Status berhasil diupdate' });
    });
});

// DELETE - Hapus pendaftar (admin)
app.delete('/api/pendaftar/:id', (req, res) => {
    const query = 'DELETE FROM pendaftaran WHERE id = ?';
    
    db.run(query, [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ success: false, error: err.message });
            return;
        }
        
        if (this.changes === 0) {
            res.status(404).json({ success: false, error: 'Pendaftaran tidak ditemukan' });
            return;
        }
        
        res.json({ success: true, message: 'Pendaftaran berhasil dihapus' });
    });
});

// GET - Statistik
app.get('/api/statistik', (req, res) => {
    const queries = {
        total: 'SELECT COUNT(*) as total FROM pendaftaran',
        menunggu: "SELECT COUNT(*) as count FROM pendaftaran WHERE status = 'menunggu'",
        diterima: "SELECT COUNT(*) as count FROM pendaftaran WHERE status = 'diterima'",
        ditolak: "SELECT COUNT(*) as count FROM pendaftaran WHERE status = 'ditolak'"
    };

    let results = {};
    let completed = 0;

    Object.keys(queries).forEach(key => {
        db.get(queries[key], [], (err, row) => {
            if (!err && row) {
                results[key] = row.count || row.total || 0;
            }
            completed++;
            
            if (completed === Object.keys(queries).length) {
                res.json({ success: true, data: results });
            }
        });
    });
});

// ==================== ADMIN ROUTES ====================

// Serve admin page
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Login admin (simple session)
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    // Simple bcrypt comparison
    const bcrypt = require('bcryptjs');
    
    db.get('SELECT * FROM admin WHERE username = ?', [username], (err, admin) => {
        if (err) {
            res.status(500).json({ success: false, error: err.message });
            return;
        }
        
        if (!admin) {
            res.status(401).json({ success: false, error: 'Username tidak ditemukan' });
            return;
        }
        
        if (bcrypt.compareSync(password, admin.password)) {
            res.json({ 
                success: true, 
                message: 'Login berhasil',
                admin: { id: admin.id, username: admin.username, nama_admin: admin.nama_admin }
            });
        } else {
            res.status(401).json({ success: false, error: 'Password salah' });
        }
    });
});

// ==================== FRONTEND ROUTES ====================

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/index', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/daftar', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'daftar.html'));
});

app.get('/jadwal', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'jadwal.html'));
});

app.get('/tata-cara', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'tata-cara.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server ROHIS SMANSA berjalan di http://localhost:${PORT}`);
    console.log(`📋 Admin panel tersedia di http://localhost:${PORT}/admin`);
});
