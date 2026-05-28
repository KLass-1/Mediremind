const express = require('express');
const router = express.Router();
const {
  getTodaySchedules,
  getUpcomingSchedules,
  getMissedSchedules,
  updateScheduleStatus,
  getComplianceStats,
} = require('../controllers/scheduleController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/today', getTodaySchedules);
router.get('/upcoming', getUpcomingSchedules);
router.get('/missed', getMissedSchedules);
router.get('/stats', getComplianceStats);
router.put('/:id/status', updateScheduleStatus);

module.exports = router;
