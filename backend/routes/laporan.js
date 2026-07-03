const router = require('express').Router();
const laporanController = require('../controllers/laporanController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', laporanController.getLaporan);

module.exports = router;
