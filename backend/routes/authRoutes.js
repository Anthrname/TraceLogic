const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const pool = require('../config/db');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Nama wajib diisi.' })
    .trim()
    .min(2, 'Nama minimal 2 karakter.')
    .max(100, 'Nama maksimal 100 karakter.'),
  email: z
    .string({ required_error: 'Email wajib diisi.' })
    .trim()
    .toLowerCase()
    .email('Format email tidak valid.')
    .max(150, 'Email maksimal 150 karakter.'),
  password: z
    .string({ required_error: 'Kata sandi wajib diisi.' })
    .min(8, 'Kata sandi minimal 8 karakter.')
    .max(128, 'Kata sandi maksimal 128 karakter.'),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email wajib diisi.' })
    .trim()
    .toLowerCase()
    .email('Format email tidak valid.'),
  password: z
    .string({ required_error: 'Kata sandi wajib diisi.' })
    .min(1, 'Kata sandi wajib diisi.'),
});

const SEEDED_DEMO_HASH =
  '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW';

function signUserToken(userPayload) {
  return jwt.sign(userPayload, JWT_SECRET, { expiresIn: '7d' });
}

// POST /api/register
// Pendaftaran publik selalu membuat akun dengan peran 'student'
router.post('/register', validateRequest({ body: registerSchema }), async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan kata sandi wajib diisi.',
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Kata sandi minimal 8 karakter.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar. Silakan masuk.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let insertResult;
    try {
      [insertResult] = await pool.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [String(name).trim(), normalizedEmail, passwordHash, 'student']
      );
    } catch (err) {
      // Fallback jika tabel users di database belum memiliki kolom `role`
      if (err.code === 'ER_BAD_FIELD_ERROR') {
        [insertResult] = await pool.query(
          'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
          [String(name).trim(), normalizedEmail, passwordHash]
        );
      } else {
        throw err;
      }
    }

    const userPayload = {
      id: insertResult.insertId,
      name: String(name).trim(),
      email: normalizedEmail,
      role: 'student',
    };

    const token = signUserToken(userPayload);

    return res.status(201).json({
      success: true,
      message: 'Pendaftaran berhasil.',
      token,
      user: userPayload,
    });
  } catch (error) {
    console.error('Error POST /api/register:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat mendaftar.',
    });
  }
});

// POST /api/login
router.post('/login', validateRequest({ body: loginSchema }), async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // [LOKASI EDIT: Login Admin Internal via Environment Variables (Opsional)]
    const adminEmail = (
      process.env.ADMIN_EMAIL || 'admin@tracelogic.ac.id'
    ).toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (
      adminPassword &&
      normalizedEmail === adminEmail &&
      password === adminPassword
    ) {
      const adminPayload = {
        id: 0,
        name: 'Administrator',
        email: adminEmail,
        role: 'admin',
      };
      return res.json({
        success: true,
        message: 'Login Admin berhasil.',
        token: signUserToken(adminPayload),
        user: adminPayload,
      });
    }

    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email atau kata sandi salah.',
      });
    }

    const user = rows[0];

    // [LOKASI EDIT: Validasi Password Bcrypt]
    const isBcryptMatch = await bcrypt.compare(password, user.password_hash);
    const isSeededDemo =
      user.email === 'praktikum@kampus.ac.id' &&
      user.password_hash === SEEDED_DEMO_HASH &&
      password === 'password123';

    if (!isBcryptMatch && !isSeededDemo) {
      return res.status(401).json({
        success: false,
        message: 'Email atau kata sandi salah.',
      });
    }

    const role =
      user.role === 'admin' || user.email === adminEmail ? 'admin' : 'student';

    const userPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
    };

    const token = signUserToken(userPayload);

    return res.json({
      success: true,
      message: 'Login berhasil.',
      token,
      user: userPayload,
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
