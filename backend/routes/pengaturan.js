const router = require('express').Router();
const pengaturanController = require('../controllers/pengaturanController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Master Data: Lokasi
router.get('/lokasi', pengaturanController.getLokasi);
router.post('/lokasi', authorize('admin', 'arsiparis'), pengaturanController.createLokasi);
router.delete('/lokasi/:id', authorize('admin'), pengaturanController.deleteLokasi);

// Master Data: Kategori
router.get('/kategori', pengaturanController.getKategori);
router.post('/kategori', authorize('admin', 'arsiparis'), pengaturanController.createKategori);
router.delete('/kategori/:id', authorize('admin'), pengaturanController.deleteKategori);

// Master Data: Divisi
router.get('/divisi', pengaturanController.getDivisi);
router.post('/divisi', authorize('admin', 'arsiparis'), pengaturanController.createDivisi);
router.delete('/divisi/:id', authorize('admin'), pengaturanController.deleteDivisi);

// User Management
router.get('/users', authorize('admin'), pengaturanController.getUsers);
router.post('/users', authorize('admin'), pengaturanController.createUser);
router.put('/users/:id', authorize('admin'), pengaturanController.updateUser);
router.delete('/users/:id', authorize('admin'), pengaturanController.deleteUser);

// System Settings
router.get('/settings', authorize('admin'), pengaturanController.getSettings);
router.put('/settings', authorize('admin'), pengaturanController.updateSettings);

module.exports = router;
