const router = require('express').Router();
const alihLokasiController = require('../controllers/alihLokasiController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', alihLokasiController.getAll);
router.get('/:id', alihLokasiController.getById);
router.post('/', alihLokasiController.create);
router.put('/:id', alihLokasiController.update);
router.delete('/:id', alihLokasiController.delete);

module.exports = router;
