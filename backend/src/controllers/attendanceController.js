const Attendance = require('../models/Attendance');

// Get attendance for a subject/month
const getAttendance = async (req, res) => {
  try {
    const { subjectId, month, year } = req.query;
    let query = { user: req.user._id };
    
    if (subjectId) query.subject = subjectId === 'null' ? null : subjectId;
    
    if (month && year) {
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
      query.date = { $gte: startDate, $lte: endDate };
    }

    const records = await Attendance.find(query).sort({ date: 1 });
    res.json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all attendance for a subject (for stats)
const getAllAttendance = async (req, res) => {
  try {
    const { subjectId } = req.query;
    let query = { user: req.user._id };
    if (subjectId) query.subject = subjectId === 'null' ? null : subjectId;

    const records = await Attendance.find(query).sort({ date: 1 });
    res.json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Mark attendance
const markAttendance = async (req, res) => {
  try {
    const { subjectId, date, status, note } = req.body;

    const record = await Attendance.findOneAndUpdate(
      { user: req.user._id, subject: subjectId || null, date },
      { status, note: note || '', user: req.user._id, subject: subjectId || null, date },
      { upsert: true, new: true }
    );

    res.json({ success: true, record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete attendance record
const deleteAttendance = async (req, res) => {
  try {
    await Attendance.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get stats
const getStats = async (req, res) => {
  try {
    const { subjectId } = req.query;
    let query = { user: req.user._id };
    if (subjectId) query.subject = subjectId === 'null' ? null : subjectId;

    const records = await Attendance.find(query);
    
    const total = records.filter(r => r.status !== 'holiday' && r.status !== 'sunday').length;
    const present = records.filter(r => r.status === 'present').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const holidays = records.filter(r => r.status === 'holiday').length;
    
    const percentage = total > 0 ? ((present / total) * 100).toFixed(2) : 0;

    res.json({ success: true, stats: { total, present, absent, holidays, percentage } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get monthly report
const getMonthlyReport = async (req, res) => {
  try {
    const { subjectId, year } = req.query;
    let query = { user: req.user._id };
    if (subjectId) query.subject = subjectId === 'null' ? null : subjectId;
    if (year) query.date = { $gte: `${year}-01-01`, $lte: `${year}-12-31` };

    const records = await Attendance.find(query);
    
    const monthly = {};
    for (let m = 1; m <= 12; m++) {
      const key = String(m).padStart(2, '0');
      const monthRecords = records.filter(r => r.date.startsWith(`${year}-${key}`));
      const total = monthRecords.filter(r => r.status !== 'holiday' && r.status !== 'sunday').length;
      const present = monthRecords.filter(r => r.status === 'present').length;
      const absent = monthRecords.filter(r => r.status === 'absent').length;
      monthly[m] = {
        total, present, absent,
        percentage: total > 0 ? ((present / total) * 100).toFixed(2) : 0
      };
    }

    res.json({ success: true, monthly });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAttendance, getAllAttendance, markAttendance, deleteAttendance, getStats, getMonthlyReport };
