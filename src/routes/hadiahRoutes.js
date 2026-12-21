const express = require('express');
const { verifyToken, onlyPetugas } = require('../middleware/auth');
const { getAll, create, update, remove } = require('../controllers/hadiahController');

const router = express.Router();

router.get('/', verifyToken, getAll);
router.post('/', verifyToken, onlyPetugas, create);
router.put('/:id', verifyToken, onlyPetugas, update);
router.delete('/:id', verifyToken, onlyPetugas, remove);

module.exports = router;