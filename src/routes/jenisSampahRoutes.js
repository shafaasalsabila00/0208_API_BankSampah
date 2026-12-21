const express = require('express');
const { verifyToken, onlyPetugas } = require('../middleware/auth');
const { getAll } = require('../controllers/jenisSampahController');

const router = express.Router();

router.get('/', verifyToken, onlyPetugas, getAll);

module.exports = router;