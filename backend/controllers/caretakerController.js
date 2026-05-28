const User = require('../models/User');
const Medicine = require('../models/Medicine');
const Schedule = require('../models/Schedule');

// @desc    Get assigned patients for caretaker
// @route   GET /api/caretakers/patients
exports.getPatients = async (req, res) => {
  try {
    const caretaker = await User.findById(req.user._id).populate(
      'assignedPatients',
      'name email phone createdAt'
    );

    res.json({
      success: true,
      count: caretaker.assignedPatients.length,
      data: caretaker.assignedPatients,
    });
  } catch (error) {
    console.error('GetPatients error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get a patient's medication schedules (read-only for caretaker)
// @route   GET /api/caretakers/patients/:patientId/schedules
exports.getPatientSchedules = async (req, res) => {
  try {
    // Verify the caretaker has this patient assigned
    const caretaker = await User.findById(req.user._id);
    if (
      !caretaker.assignedPatients.includes(req.params.patientId)
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this patient\'s data',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const schedules = await Schedule.find({
      userId: req.params.patientId,
      scheduledDate: { $gte: today, $lt: nextWeek },
    })
      .sort({ scheduledDate: 1, scheduledTime: 1 })
      .populate('medicineId', 'name dosage notes');

    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    console.error('GetPatientSchedules error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get a patient's medicines (read-only for caretaker)
// @route   GET /api/caretakers/patients/:patientId/medicines
exports.getPatientMedicines = async (req, res) => {
  try {
    const caretaker = await User.findById(req.user._id);
    if (!caretaker.assignedPatients.includes(req.params.patientId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this patient\'s data',
      });
    }

    const medicines = await Medicine.find({
      userId: req.params.patientId,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.json({ success: true, count: medicines.length, data: medicines });
  } catch (error) {
    console.error('GetPatientMedicines error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get a patient's compliance stats (read-only for caretaker)
// @route   GET /api/caretakers/patients/:patientId/stats
exports.getPatientStats = async (req, res) => {
  try {
    const caretaker = await User.findById(req.user._id);
    if (!caretaker.assignedPatients.includes(req.params.patientId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this patient\'s data',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [total, taken, missed] = await Promise.all([
      Schedule.countDocuments({
        userId: req.params.patientId,
        scheduledDate: { $gte: thirtyDaysAgo, $lt: tomorrow },
      }),
      Schedule.countDocuments({
        userId: req.params.patientId,
        scheduledDate: { $gte: thirtyDaysAgo, $lt: tomorrow },
        status: 'taken',
      }),
      Schedule.countDocuments({
        userId: req.params.patientId,
        scheduledDate: { $gte: thirtyDaysAgo, $lt: tomorrow },
        status: 'missed',
      }),
    ]);

    const compliance = total > 0 ? Math.round((taken / total) * 100) : 0;

    res.json({
      success: true,
      data: { total, taken, missed, pending: total - taken - missed, compliance },
    });
  } catch (error) {
    console.error('GetPatientStats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Assign a patient to caretaker (by patient email)
// @route   POST /api/caretakers/patients
exports.assignPatient = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the patient\'s email',
      });
    }

    const patient = await User.findOne({ email, role: 'patient' });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found with that email',
      });
    }

    const caretaker = await User.findById(req.user._id);
    if (caretaker.assignedPatients.includes(patient._id)) {
      return res.status(400).json({
        success: false,
        message: 'Patient is already assigned to you',
      });
    }

    caretaker.assignedPatients.push(patient._id);
    await caretaker.save();

    res.json({
      success: true,
      message: `Patient ${patient.name} has been assigned`,
      data: { id: patient._id, name: patient.name, email: patient.email },
    });
  } catch (error) {
    console.error('AssignPatient error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
