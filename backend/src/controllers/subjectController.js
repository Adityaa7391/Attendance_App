const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');

// Get all subjects
const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ user: req.user._id }).sort({ createdAt: 1 });
    res.json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create subject
const createSubject = async (req, res) => {
  try {
    const { name, targetPercentage, color } = req.body;
    const subject = await Subject.create({
      user: req.user._id,
      name,
      targetPercentage: targetPercentage || 75,
      color: color || '#6C63FF'
    });
    res.status(201).json({ success: true, subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update subject
const updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete subject
const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    if (subject.isDefault) return res.status(400).json({ success: false, message: 'Cannot delete default subject' });
    
    await Attendance.deleteMany({ user: req.user._id, subject: req.params.id });
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getSubjects, createSubject, updateSubject, deleteSubject };
