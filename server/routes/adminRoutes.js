const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getStudents,
  toggleStudentStatus,
  getReports
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

router.use(protect, requireRole('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/students', getStudents);
router.patch('/students/:id/status', toggleStudentStatus);
router.get('/reports', getReports);

module.exports = router;
