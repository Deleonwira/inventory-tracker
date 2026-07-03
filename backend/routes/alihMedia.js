const router = require('express').Router();
const alihMediaController = require('../controllers/alihMediaController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', alihMediaController.getAll);
router.get('/:id', alihMediaController.getById);
router.post('/', alihMediaController.create);
router.put('/:id', alihMediaController.update);
router.delete('/:id', alihMediaController.delete);

module.exports = router;
