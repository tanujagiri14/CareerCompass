const express = require('express');
const router = express.Router();
const {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany
} = require('../controllers/companyController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

router.get('/', getCompanies);
router.get('/:id', getCompanyById);
router.post('/', protect, requireRole('admin'), createCompany);
router.put('/:id', protect, requireRole('admin'), updateCompany);
router.delete('/:id', protect, requireRole('admin'), deleteCompany);

module.exports = router;
