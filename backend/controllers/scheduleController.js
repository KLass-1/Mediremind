const Schedule = require('../models/Schedule');
const StatusLog = require('../models/StatusLog');

// @desc    Get today's schedules for current user
// @route   GET /api/schedules/today
exports.getTodaySchedules = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const schedules = await Schedule.find({
      userId: req.user._id,
      scheduledDate: { $gte: today, $lt: tomorrow },
    })
      .sort({ scheduledTime: 1 })
      .populate('medicineId', 'name dosage notes');

    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    console.error('GetTodaySchedules error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get upcoming schedules (next 7 days)
// @route   GET /api/schedules/upcoming
exports.getUpcomingSchedules = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const schedules = await Schedule.find({
      userId: req.user._id,
      scheduledDate: { $gte: today, $lt: nextWeek },
      status: 'pending',
    })
      .sort({ scheduledDate: 1, scheduledTime: 1 })
      .populate('medicineId', 'name dosage notes')
      .limit(50);

    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    console.error('GetUpcomingSchedules error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get missed schedules
// @route   GET /api/schedules/missed
exports.getMissedSchedules = async (req, res) => {
  try {
    const schedules = await Schedule.find({
      userId: req.user._id,
      status: 'missed',
    })
      .sort({ scheduledDate: -1, scheduledTime: -1 })
      .populate('medicineId', 'name dosage notes')
      .limit(50);

    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    console.error('GetMissedSchedules error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update schedule status (mark as taken/missed)
// @route   PUT /api/schedules/:id/status
exports.updateScheduleStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['taken', 'missed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "taken" or "missed"',
      });
    }

    const schedule = await Schedule.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
      });
    }

    schedule.status = status;
    if (status === 'taken') {
      schedule.takenAt = new Date();
    }
    await schedule.save();

    // Log the status change
    await StatusLog.create({
      userId: req.user._id,
      medicineId: schedule.medicineId,
      scheduleId: schedule._id,
      action: status,
    });

    res.json({ success: true, data: schedule });
  } catch (error) {
    console.error('UpdateScheduleStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get compliance stats for current user
// @route   GET /api/schedules/stats
exports.getComplianceStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [total, taken, missed] = await Promise.all([
      Schedule.countDocuments({
        userId: req.user._id,
        scheduledDate: { $gte: thirtyDaysAgo, $lt: tomorrow },
      }),
      Schedule.countDocuments({
        userId: req.user._id,
        scheduledDate: { $gte: thirtyDaysAgo, $lt: tomorrow },
        status: 'taken',
      }),
      Schedule.countDocuments({
        userId: req.user._id,
        scheduledDate: { $gte: thirtyDaysAgo, $lt: tomorrow },
        status: 'missed',
      }),
    ]);

    const compliance = total > 0 ? Math.round((taken / total) * 100) : 0;

    res.json({
      success: true,
      data: {
        total,
        taken,
        missed,
        pending: total - taken - missed,
        compliance,
      },
    });
  } catch (error) {
    console.error('GetComplianceStats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};