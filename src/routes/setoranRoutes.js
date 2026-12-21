const express = require('express');
const { verifyToken, onlyPetugas } = require('../middleware/auth');
const { getAll, create } = require('../controllers/setoranController');

const router = express.Router();

router.get('/', verifyToken, getAll);
router.post('/', verifyToken, onlyPetugas, create);

module.exports = router;