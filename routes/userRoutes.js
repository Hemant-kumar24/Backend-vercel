const express = require('express');
const router = express.Router();
const userAuth = require('../middlewares/userAuth');
const { getUserProfile, updateUserProfile } = require('../controllers/userController');
const {
  getOverview,
  getFavorites,
  addFavorite,
  removeFavorite,
  getMyReviews,
  addReview,
  getNotifications,
  markNotificationRead,
} = require('../controllers/dashboardController');

// Profile
router.get('/profile', userAuth, getUserProfile);
router.put('/profile', userAuth, updateUserProfile);

// Dashboard overview
router.get('/overview', userAuth, getOverview);

// Favorites
router.get('/favorites', userAuth, getFavorites);
router.post('/favorites', userAuth, addFavorite);
router.delete('/favorites/:hostelId', userAuth, removeFavorite);

// Reviews
router.get('/reviews', userAuth, getMyReviews);
router.post('/reviews', userAuth, addReview);

// Notifications
router.get('/notifications', userAuth, getNotifications);
router.patch('/notifications/:id/read', userAuth, markNotificationRead);

module.exports = router;