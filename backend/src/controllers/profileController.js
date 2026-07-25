const User = require('../models/User');

// Update profile
const updateProfile = async (req, res) => {
  try {
    const { name, targetPercentage, organization, department, darkMode } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, targetPercentage, organization, department, darkMode },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update password
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { updateProfile, updatePassword };
