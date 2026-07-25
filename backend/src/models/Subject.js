const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  targetPercentage: { type: Number, default: 75 },
  color: { type: String, default: '#6C63FF' },
  isDefault: { type: Boolean, default: false }, // true = overall (no subject mode)
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subject', subjectSchema);
