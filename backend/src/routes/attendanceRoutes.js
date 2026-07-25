const express = require('express');
const router = express.Router();
const { getAttendance, getAllAttendance, markAttendance, deleteAttendance, getStats, getMonthlyReport } = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAttendance);
router.get('/all', protect, getAllAttendance);
router.get('/stats', protect, getStats);
router.get('/monthly-report', protect, getMonthlyReport);
router.post('/mark', protect, markAttendance);
router.delete('/:id', protect, deleteAttendance);

module.exports = router;
