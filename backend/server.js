const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// [LOKASI EDIT: Konfigurasi CORS untuk Localhost & Vercel]
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Izinkan request tanpa origin (Postman/curl) atau dari origin yang diizinkan / *.vercel.app
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);

// Wajib ada agar Backend bisa membaca data JSON yang dikirim React (req.body)
app.use(express.json());

// Health check root & /api/health
app.get('/', (_req, res) => {
  res.json({ success: true, message: 'TraceLogic Backend API aktif di Vercel.' });
});

// Daftarkan rute API
app.use('/api', require('./routes/authRoutes'));
app.use('/api', require('./routes/courseRoutes'));
app.use('/api/questions', require('./routes/questionRoutes'));
app.use('/api', require('./routes/attemptRoutes'));
app.use('/api', require('./routes/adminRoutes'));

// Jalankan listen hanya saat berjalan lokal (bukan serverless Vercel)
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server Backend berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
