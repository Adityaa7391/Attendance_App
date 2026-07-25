const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  status: { 
    type: String, 
    enum: ['present', 'absent', 'holiday', 'sunday'], 
    required: true 
  },
  note: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicate entries
attendanceSchema.index({ user: 1, subject: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
