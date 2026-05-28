const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema(
  {
    medicineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medicine',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    medicineName: {
      type: String,
      required: true,
    },
    dosage: {
      type: String,
      required: true,
    },
    scheduledTime: {
      type: String,
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'taken', 'missed'],
      default: 'pending',
    },
    takenAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient querying
scheduleSchema.index({ userId: 1, scheduledDate: 1 });
scheduleSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);
