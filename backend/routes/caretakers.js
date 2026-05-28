const express = require('express');
const router = express.Router();
const {
  getPatients,
  getPatientSchedules,
  getPatientMedicines,
  getPatientStats,
  assignPatient,
} = require('../controllers/caretakerController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication + caretaker role
router.use(protect);
router.use(authorize('caretaker'));

router.get('/patients', getPatients);
router.post('/patients', assignPatient);
router.get('/patients/:patientId/schedules', getPatientSchedules);
router.get('/patients/:patientId/medicines', getPatientMedicines);
router.get('/patients/:patientId/stats', getPatientStats);

module.exports = router;
