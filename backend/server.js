const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
app.set('trust proxy', 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// [LOKASI EDIT: Konfigurasi CORS Ketat untuk Localhost & Domain Frontend Anda]
const allowedOrigins = [
  'http://localhost:5173',
  'https://trace-logic-fqd4.vercel.app',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      const isOwnVercelPreview =
        origin && /^https:\/\/trace-logic-fqd4(-[a-z0-9-]+)?\.vercel\.app$/.test(origin);
      if (!origin || allowedOrigins.includes(origin) || isOwnVercelPreview) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);

app.use(express.json({ limit: '200kb' }));

// [LOKASI EDIT: Rate Limiter Anti Brute-Force untuk Login & Register]
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 20, // Maksimal 20 percobaan per 15 menit per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login/daftar. Coba lagi dalam 15 menit.',
  },
});

app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);

// Health check root
app.get('/', (_req, res) => {
  res.json({ success: true, message: 'TraceLogic Backend API aktif di Vercel.' });
});

// Daftarkan rute API
app.use('/api', require('./routes/authRoutes'));
app.use('/api', require('./routes/courseRoutes'));
app.use('/api/questions', require('./routes/questionRoutes'));
app.use('/api', require('./routes/attemptRoutes'));
app.use('/api', require('./routes/adminRoutes'));
app.use('/api', require('./routes/gamificationRoutes'));

// Handler 404 & Global Error Handler Terpusat
app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server Backend berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
