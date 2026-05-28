const express = require('express');
const router = express.Router();
const {
  uploadPrescription,
  getPrescriptions,
  scanPrescription,
} = require('../controllers/prescriptionController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/upload', upload.single('prescriptionImage'), uploadPrescription);
router.post('/scan', upload.single('prescriptionImage'), scanPrescription);
router.get('/', getPrescriptions);

module.exports = router;
