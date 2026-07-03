const router = require('express').Router();
const dokumenController = require('../controllers/dokumenController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', dokumenController.getAll);
router.get('/:id', dokumenController.getById);
router.post('/', dokumenController.create);
router.put('/:id', dokumenController.update);
router.delete('/:id', dokumenController.delete);

module.exports = router;
