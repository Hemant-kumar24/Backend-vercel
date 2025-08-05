const express = require('express');
const router = express.Router();
const { createHostel, getAllHostels, deleteHostel, updateHostel } = require('../controllers/hostelController');
const upload = require('../middlewares/upload');
const adminAuth = require('../middlewares/adminAuth');

router.post('/', adminAuth, upload.single('image'), createHostel);
router.get('/', getAllHostels);
router.delete('/:id', adminAuth, deleteHostel);
router.put('/:id', adminAuth, upload.single('image'), updateHostel);

module.exports = router;
