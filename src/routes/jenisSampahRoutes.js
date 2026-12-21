const { getAll, create, update, remove } = require('../controllers/jenisSampahController');
const { verifyToken, onlyPetugas } = require('../middleware/auth');
const { getAll } = require('../controllers/jenisSampahController');

const router = express.Router();

router.get('/', verifyToken, onlyPetugas, getAll);
router.post('/', verifyToken, onlyPetugas, create);
router.put('/:id', verifyToken, onlyPetugas, update);
router.delete('/:id', verifyToken, onlyPetugas, remove);

module.exports = router;