const express = require('express');
const { verifyToken, onlyPetugas, onlyWarga } = require('../middleware/auth');
const { getAll, create, updateStatus, remove } = require('../controllers/penukaranController');

const router = express.Router();

router.get('/', verifyToken, getAll);
router.post('/', verifyToken, onlyWarga, create);
router.put('/:id/status', verifyToken, onlyPetugas, updateStatus);
router.delete('/:id', verifyToken, onlyPetugas, remove);

module.exports = router;