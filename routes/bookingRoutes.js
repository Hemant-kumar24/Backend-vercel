const express = require('express');
const router = express.Router();
const { createBooking, getAllBookings, updateBookingStatus } = require('../controllers/bookingController');
const userAuth = require('../middlewares/userAuth');
const adminAuth = require('../middlewares/adminAuth');

router.post('/', userAuth, createBooking); // user booking
router.get('/admin', adminAuth, getAllBookings); // admin view all
router.put('/admin/:id', adminAuth, updateBookingStatus); // admin update

module.exports = router;
