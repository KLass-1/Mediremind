const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getMedicines,
  getMedicine,
  addMedicine,
  updateMedicine,
  deleteMedicine,
} = require('../controllers/medicineController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.get('/', getMedicines);
router.get('/:id', getMedicine);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Medicine name is required'),
    body('dosage').trim().notEmpty().withMessage('Dosage is required'),
    body('times')
      .isArray({ min: 1 })
      .withMessage('At least one time is required'),
    body('startDate').notEmpty().withMessage('Start date is required'),
    body('endDate').notEmpty().withMessage('End date is required'),
  ],
  addMedicine
);

router.put('/:id', updateMedicine);
router.delete('/:id', deleteMedicine);

module.exports = router;
