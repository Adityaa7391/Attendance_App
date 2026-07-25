const User = require('../models/User');
const Subject = require('../models/Subject');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d'
  });
};

// Register
const register = async (req, res) => {
  try {
    const { name, email, password, role, targetPercentage, organization, department } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({
      name, email, password, role,
      targetPercentage: targetPercentage || 75,
      organization: organization || '',
      department: department || ''
    });

    // Create a default "Overall" subject for the user
    await Subject.create({
      user: user._id,
      name: 'Overall',
      targetPercentage: targetPercentage || 75,
      color: '#6C63FF',
      isDefault: true
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        targetPercentage: user.targetPercentage,
        organization: user.organization,
        department: user.department,
        darkMode: user.darkMode
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        targetPercentage: user.targetPercentage,
        organization: user.organization,
        department: user.department,
        darkMode: user.darkMode
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Forgot Password (simple reset - in production use email OTP)
const forgotPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account with this email' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get current user
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

module.exports = { register, login, forgotPassword, getMe };
