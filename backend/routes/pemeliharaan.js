const router = require('express').Router();
const pemeliharaanController = require('../controllers/pemeliharaanController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', pemeliharaanController.getAll);
router.get('/:id', pemeliharaanController.getById);
router.post('/', pemeliharaanController.create);
router.put('/:id', pemeliharaanController.update);
router.delete('/:id', pemeliharaanController.delete);

module.exports = router;
