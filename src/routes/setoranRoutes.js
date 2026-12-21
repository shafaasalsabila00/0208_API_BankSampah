const { getAll, create, update, remove } = require('../controllers/setoranController');
const { verifyToken, onlyPetugas } = require('../middleware/auth');
const { getAll, create } = require('../controllers/setoranController');

const router = express.Router();

router.get('/', verifyToken, getAll);
router.post('/', verifyToken, onlyPetugas, create);
router.put('/:id', verifyToken, onlyPetugas, update);
router.delete('/:id', verifyToken, onlyPetugas, remove);

module.exports = router;