const express = require('express');
const router = express.Router();
const { updateProfile, updatePassword } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

router.put('/update', protect, updateProfile);
router.put('/password', protect, updatePassword);

module.exports = router;
