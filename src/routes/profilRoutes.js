const express = require('express');
const { verifyToken } = require('../middleware/auth');
const { getProfil } = require('../controllers/profilController');

const router = express.Router();

router.get('/', verifyToken, getProfil);

module.exports = router;