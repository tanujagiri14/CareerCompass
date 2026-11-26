const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob
} = require('../controllers/jobController');
const { protect, optionalProtect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

router.get('/', optionalProtect, getJobs);
router.get('/:id', optionalProtect, getJobById);
router.post('/', protect, requireRole('admin'), createJob);
router.put('/:id', protect, requireRole('admin'), updateJob);
router.delete('/:id', protect, requireRole('admin'), deleteJob);

module.exports = router;
