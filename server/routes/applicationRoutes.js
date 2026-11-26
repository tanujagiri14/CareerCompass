const express = require('express');
const router = express.Router();
const {
  applyForJob,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

router.post('/', protect, requireRole('student'), applyForJob);
router.get('/my', protect, requireRole('student'), getMyApplications);
router.get('/', protect, requireRole('admin'), getAllApplications);
router.get('/:id', protect, getApplicationById);
router.patch('/:id/status', protect, requireRole('admin'), updateApplicationStatus);

module.exports = router;
