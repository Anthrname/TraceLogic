const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// 1. Izinkan Frontend React (port 5173) mengakses Backend ini
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// 2. Wajib ada agar Backend bisa membaca data JSON yang dikirim React (req.body)
app.use(express.json());

// Daftarkan rute API
app.use('/api', require('./routes/authRoutes'));
app.use('/api', require('./routes/courseRoutes'));
app.use('/api/questions', require('./routes/questionRoutes'));
app.use('/api', require('./routes/attemptRoutes'));
app.use('/api', require('./routes/adminRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server Backend berjalan di http://localhost:${PORT}`);
});
