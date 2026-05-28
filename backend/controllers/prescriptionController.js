const Medicine = require('../models/Medicine');
const Schedule = require('../models/Schedule');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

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

// @desc    Upload prescription image and add medicines
// @route   POST /api/prescriptions/upload
exports.uploadPrescription = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a prescription image',
      });
    }

    const { medicines, patientId } = req.body;
    let parsedMedicines;

    try {
      parsedMedicines =
        typeof medicines === 'string' ? JSON.parse(medicines) : medicines;
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Invalid medicines data format',
      });
    }

    if (!parsedMedicines || !Array.isArray(parsedMedicines) || parsedMedicines.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one medicine',
      });
    }

    const imagePath = req.file.filename;
    const createdMedicines = [];

    let targetUserId = req.user._id;

    // Check if caretaker is assigning to a patient
    if (req.user.role === 'caretaker' && patientId) {
      const user = await User.findById(req.user._id);
      if (!user.assignedPatients.includes(patientId)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to upload prescription for this patient',
        });
      }
      targetUserId = patientId;
    }

    for (const med of parsedMedicines) {
      const medicine = await Medicine.create({
        userId: targetUserId,
        name: med.name,
        dosage: med.dosage,
        frequency: med.frequency || 'once',
        times: med.times || ['08:00'],
        startDate: med.startDate,
        endDate: med.endDate,
        notes: med.notes || '',
        prescriptionImage: imagePath,
      });

      await generateSchedules(medicine);
      createdMedicines.push(medicine);
    }

    res.status(201).json({
      success: true,
      message: `Prescription uploaded and ${createdMedicines.length} medicine(s) added`,
      prescriptionImage: imagePath,
      data: createdMedicines,
    });
  } catch (error) {
    console.error('Upload prescription error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all prescriptions (medicines with images)
// @route   GET /api/prescriptions
exports.getPrescriptions = async (req, res) => {
  try {
    const medicines = await Medicine.find({
      userId: req.user._id,
      prescriptionImage: { $ne: '' },
    }).sort({ createdAt: -1 });

    res.json({ success: true, count: medicines.length, data: medicines });
  } catch (error) {
    console.error('GetPrescriptions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Scan prescription image using Gemini API
// @route   POST /api/prescriptions/scan
exports.scanPrescription = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded for scanning' });
    }

    if (!process.env.GEMINI_API_KEY) {
      fs.unlinkSync(req.file.path);
      return res.status(500).json({ success: false, message: 'GEMINI_API_KEY is not configured on the server. Please add it to your .env file.' });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Analyze this prescription image. Extract the following information for each medicine found:
      - name: The name of the medicine (string)
      - dosage: The dosage strength, e.g. "500mg" (string)
      - frequency: How often to take it. Must be one of: "once", "twice", "thrice", "custom"
      - times: Array of time strings in "HH:MM" format (24-hour). E.g. ["08:00"] for once, ["08:00", "20:00"] for twice.
      - durationDays: Number of days to take the medicine (integer). Default to 30 if not specified.
      - notes: Any special instructions, e.g. "Take after meals" (string)
      
      Return ONLY a valid JSON array of objects with these keys. Do not wrap in markdown code blocks.
    `;

    const imageParts = [
      {
        inlineData: {
          data: fs.readFileSync(req.file.path).toString("base64"),
          mimeType: req.file.mimetype
        }
      }
    ];

    const result = await model.generateContent([prompt, ...imageParts]);
    let responseText = result.response.text();

    // Clean up file after reading
    fs.unlinkSync(req.file.path);

    responseText = responseText.replace(/\x60\x60\x60json/g, '').replace(/\x60\x60\x60/g, '').trim();

    let medicines = [];
    try {
      medicines = JSON.parse(responseText);
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", responseText);
      return res.status(500).json({ success: false, message: 'Failed to extract recognizable medicine data.' });
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const toDateString = (date) => date.toISOString().split('T')[0];

    const formattedMedicines = medicines.map(med => {
      const days = typeof med.durationDays === 'number' && med.durationDays > 0 ? med.durationDays : 30;
      const calculatedEndDate = new Date(tomorrow);
      calculatedEndDate.setDate(calculatedEndDate.getDate() + days - 1);

      return {
        name: med.name || 'Unknown',
        dosage: med.dosage || '',
        frequency: med.frequency || 'once',
        times: Array.isArray(med.times) && med.times.length > 0 ? med.times : ['08:00'],
        startDate: toDateString(tomorrow),
        endDate: toDateString(calculatedEndDate),
        notes: med.notes || ''
      };
    });

    res.json({ success: true, data: formattedMedicines });

  } catch (error) {
    console.error('OCR scanning error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    let errorMessage = 'Server error during scanning. Make sure the API key is valid.';
    if (error.status === 404) {
      errorMessage = 'Model not found or API key invalid. Please verify your Gemini API key has access to the flash model.';
    } else if (error.message) {
      errorMessage = `Gemini API Error: ${error.message}`;
    }

    res.status(500).json({ success: false, message: errorMessage });
  }
};
