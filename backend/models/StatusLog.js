const mongoose = require('mongoose');

const statusLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    medicineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medicine',
      required: true,
    },
    scheduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Schedule',
      required: true,
    },
    action: {
      type: String,
      enum: ['taken', 'missed', 'rescheduled'],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

statusLogSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('StatusLog', statusLogSchema);
