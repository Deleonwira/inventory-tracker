const router = require('express').Router();
const auditTrailController = require('../controllers/auditTrailController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', auditTrailController.getAll);

module.exports = router;
