const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token tidak ditemukan.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa.' });
  }
};

exports.onlyPetugas = (req, res, next) => {
  if (req.user.role !== 'petugas') {
    return res.status(403).json({ message: 'Akses ditolak. Khusus petugas.' });
  }
  next();
};

exports.onlyWarga = (req, res, next) => {
  if (req.user.role !== 'warga') {
    return res.status(403).json({ message: 'Akses ditolak. Khusus warga.' });
  }
  next();
};