const Medicine = require('../models/Medicine');
const Schedule = require('../models/Schedule');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Helper: Generate schedule entries for a medicine
const generateSchedules = async (medicine) => {
  const schedules = [];
  const start = new Date(medicine.startDate);
  const end = new Date(medicine.endDate);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    for (const time of medicine.times) {
      schedules.push({
        medicineId: medicine._id,
        userId: medicine.userId,
        medicineName: medicine.name,
        dosage: medicine.dosage,
        scheduledTime: time,
        scheduledDate: new Date(d),
        status: 'pending',
      });
    }
  }

  if (schedules.length > 0) {
    await Schedule.insertMany(schedules);
  }

  return schedules.length;
};

// @desc    Get all medicines for current user
// @route   GET /api/medicines
exports.getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    res.json({ success: true, count: medicines.length, data: medicines });
  } catch (error) {
    console.error('GetMedicines error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single medicine
// @route   GET /api/medicines/:id
exports.getMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    res.json({ success: true, data: medicine });
  } catch (error) {
    console.error('GetMedicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Add a new medicine (manual scheduling)
// @route   POST /api/medicines
exports.addMedicine = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, dosage, frequency, times, startDate, endDate, notes, patientId } =
      req.body;

    let targetUserId = req.user._id;

    console.log('=== ADD MEDICINE DEBUG ===');
    console.log('User Role:', req.user.role);
    console.log('Provided patientId:', patientId);

    // Check if caretaker is assigning to a patient
    if (req.user.role === 'caretaker' && patientId) {
      console.log('Caretaker condition met. Fetching user...');
      const user = await User.findById(req.user._id);
      console.log('Assigned patients:', user.assignedPatients);
      
      // Need toString() comparison for ObjectIds
      const isAssigned = user.assignedPatients.some(id => id.toString() === patientId.toString());
      console.log('Is Assigned?', isAssigned);
      
      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to add medicine for this patient',
        });
      }
      targetUserId = patientId;
    }

    const medicine = await Medicine.create({
      userId: targetUserId,
      name,
      dosage,
      frequency,
      times,
      startDate,
      endDate,
      notes,
    });

    // Auto-generate schedule entries
    const schedulesCreated = await generateSchedules(medicine);

    res.status(201).json({
      success: true,
      data: medicine,
      schedulesCreated,
    });
  } catch (error) {
    console.error('AddMedicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update a medicine
// @route   PUT /api/medicines/:id
exports.updateMedicine = async (req, res) => {
  try {
    let medicine = await Medicine.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    const { name, dosage, frequency, times, startDate, endDate, notes, isActive } =
      req.body;

    medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { name, dosage, frequency, times, startDate, endDate, notes, isActive },
      { new: true, runValidators: true }
    );

    // Regenerate future schedules if dates or times changed
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await Schedule.deleteMany({
      medicineId: medicine._id,
      scheduledDate: { $gte: today },
      status: 'pending',
    });
    await generateSchedules(medicine);

    res.json({ success: true, data: medicine });
  } catch (error) {
    console.error('UpdateMedicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete a medicine
// @route   DELETE /api/medicines/:id
exports.deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    // Remove associated pending schedules
    await Schedule.deleteMany({
      medicineId: medicine._id,
      status: 'pending',
    });

    await medicine.deleteOne();

    res.json({ success: true, message: 'Medicine removed' });
  } catch (error) {
    console.error('DeleteMedicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
