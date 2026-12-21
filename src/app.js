require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const { verifyToken, onlyPetugas } = require('./middleware/auth');
const jenisSampahRoutes = require('./routes/jenisSampahRoutes');
const hadiahRoutes = require('./routes/hadiahRoutes');
const wargaRoutes = require('./routes/wargaRoutes');
const setoranRoutes = require('./routes/setoranRoutes');
const penukaranRoutes = require('./routes/penukaranRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'ok', database: 'terhubung' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'tidak terhubung' });
  }
});

app.use('/api/auth', authRoutes);

app.use('/api/jenis-sampah', jenisSampahRoutes);

app.use('/api/hadiah', hadiahRoutes);

app.use('/api/warga', wargaRoutes);

app.use('/api/setoran', setoranRoutes);

app.use('/api/penukaran', penukaranRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});

app.get('/api/tes-warga', verifyToken, (req, res) => {
  res.json({ message: 'Token valid.', user: req.user });
});

app.get('/api/tes-petugas', verifyToken, onlyPetugas, (req, res) => {
  res.json({ message: 'Halo petugas.', user: req.user });
});