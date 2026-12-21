const express = require('express');
const { verifyToken, onlyWarga } = require('../middleware/auth');
const { getAll, create } = require('../controllers/penukaranController');

const router = express.Router();

router.get('/', verifyToken, getAll);
router.post('/', verifyToken, onlyWarga, create);

module.exports = router;