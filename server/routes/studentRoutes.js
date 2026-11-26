const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadResume, getStudentById } = require('../controllers/studentController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const upload = require('../middleware/upload');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/resume', protect, upload.single('resume'), uploadResume);
router.get('/:id', protect, requireRole('admin'), getStudentById);

module.exports = router;
