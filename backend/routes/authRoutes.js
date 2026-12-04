const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST /api/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash, created_at FROM users WHERE email = ? LIMIT 1',
      [email.trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email tidak terdaftar.',
      });
    }

    const user = rows[0];

    // [LOKASI EDIT: Validasi Password Login]
    // Untuk kebutuhan demo/praktikum tanpa dependency bcrypt, password 'password123'
    // atau kecocokan langsung dengan password_hash diizinkan.
    // Pada produksi, ganti blok ini dengan: await bcrypt.compare(password, user.password_hash)
    const isDemoUserPassword =
      user.email === 'praktikum@kampus.ac.id' && password === 'password123';
    const isDirectMatch = password === user.password_hash;

    if (!isDemoUserPassword && !isDirectMatch) {
      return res.status(401).json({
        success: false,
        message: 'Password salah.',
      });
    }

    return res.json({
      success: true,
      message: 'Login berhasil.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error('Error POST /api/login:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat login.',
    });
  }
});

module.exports = router;
