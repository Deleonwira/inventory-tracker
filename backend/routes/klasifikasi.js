const router = require('express').Router();
const klasifikasiController = require('../controllers/klasifikasiController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', klasifikasiController.getAll);
router.get('/:id', klasifikasiController.getById);
router.post('/', klasifikasiController.create);
router.put('/:id', klasifikasiController.update);
router.delete('/:id', klasifikasiController.delete);

module.exports = router;
