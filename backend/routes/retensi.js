const router = require('express').Router();
const retensiController = require('../controllers/retensiController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', retensiController.getAll);
router.get('/:id', retensiController.getById);
router.post('/', retensiController.create);
router.put('/:id', retensiController.update);
router.delete('/:id', retensiController.delete);

module.exports = router;
