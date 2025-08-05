const express = require('express');
const {
  registerUser,
  loginUser,
  registerAdmin,
  loginAdmin,
  checkEmailExistence,
  checkUserEmail
} = require('../controllers/authController');
const router = express.Router();

router.post('/user/login', loginUser);
router.post('/user/register', registerUser);
router.post('/admin/login', loginAdmin);
router.post('/admin/register', registerAdmin);
router.post('/check-email', checkEmailExistence); 
// Add this new line
router.post('/check-email', checkUserEmail);
// 🔐 for both admin/user

module.exports = router;