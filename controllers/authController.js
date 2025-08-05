const User = require('../models/User');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// ✅ Generate JWT Token with role and isAdmin flag
const generateToken = (user, role) => {
  const payload = {
    id: user._id,
    role,
    isAdmin: role === 'admin',
  };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// ---------------- USER AUTH ------------------

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: 'User already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashed });
    await user.save();

    const token = generateToken(user, 'user');
    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register User Error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Wrong password' });

    const token = generateToken(user, 'user');
    res.status(200).json({ token, user });
  } catch (err) {
    console.error('Login User Error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
};

// ---------------- ADMIN AUTH ------------------

const registerAdmin = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await Admin.findOne({ email });
    if (existing) return res.status(400).json({ msg: 'Admin already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const admin = new Admin({ name, email, password: hashed });
    await admin.save();

    const token = generateToken(admin, 'admin');
    res.status(201).json({ token, admin });
  } catch (err) {
    console.error('Register Admin Error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
};

const loginAdmin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ msg: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json({ msg: 'Wrong password' });

    const token = generateToken(admin, 'admin');
    res.status(200).json({ token, admin });
  } catch (err) {
    console.error('Login Admin Error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
};

// ---------------- EMAIL CHECKERS ------------------

// ✅ Used by frontend during typing (email field) to instantly check user email
const checkUserEmail = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    const existingUser = await User.findOne({ email });
    return res.status(200).json({ exists: !!existingUser });
  } catch (err) {
    console.error('Check User Email Error:', err.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

// ✅ Universal email checker (for user or admin)
const checkEmailExistence = async (req, res) => {
  const { email, role } = req.body;

  if (!email || !role) {
    return res.status(400).json({ msg: 'Email and role are required' });
  }

  try {
    let exists = false;

    if (role === 'admin') {
      const admin = await Admin.findOne({ email });
      exists = !!admin;
    } else if (role === 'user') {
      const user = await User.findOne({ email });
      exists = !!user;
    } else {
      return res.status(400).json({ msg: 'Invalid role' });
    }

    return res.json({ exists });
  } catch (err) {
    console.error('Check Email Existence Error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
};

// ---------------- EXPORTS ------------------

module.exports = {
  registerUser,
  loginUser,
  registerAdmin,
  loginAdmin,
  checkUserEmail,
  checkEmailExistence,
};
