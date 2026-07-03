const router = require('express').Router();
const peminjamanController = require('../controllers/peminjamanController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/stats', peminjamanController.getStats);
router.get('/', peminjamanController.getAll);
router.get('/:id', peminjamanController.getById);
router.post('/', peminjamanController.create);
router.put('/:id', peminjamanController.update);
router.delete('/:id', peminjamanController.delete);

module.exports = router;
