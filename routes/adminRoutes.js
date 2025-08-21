const express = require('express');
const router = express.Router();
const { getAdminProfile, updateAdminProfile } = require('../controllers/adminController');
const adminAuth = require('../middlewares/adminAuth');

// Get admin profile
router.get('/profile', adminAuth, getAdminProfile);

// Update admin profile
router.put('/profile', adminAuth, updateAdminProfile);

module.exports = router;