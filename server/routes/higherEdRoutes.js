const express = require('express');
const router = express.Router();
const {
  getInstitutions,
  createInstitution,
  updateInstitution,
  deleteInstitution,
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse
} = require('../controllers/higherEdController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

// Institution routes
router.get('/institutions', getInstitutions);
router.post('/institutions', protect, requireRole('admin'), createInstitution);
router.put('/institutions/:id', protect, requireRole('admin'), updateInstitution);
router.delete('/institutions/:id', protect, requireRole('admin'), deleteInstitution);

// Course routes
router.get('/courses', getCourses);
router.get('/courses/:id', getCourseById);
router.post('/courses', protect, requireRole('admin'), createCourse);
router.put('/courses/:id', protect, requireRole('admin'), updateCourse);
router.delete('/courses/:id', protect, requireRole('admin'), deleteCourse);

module.exports = router;
