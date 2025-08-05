const express = require('express');
const router = express.Router();
const adminAuth = require('../middlewares/adminAuth');
const Hostel = require('../models/Hostel');
const upload = require('../middlewares/multerConfig'); // multer config

// Create Hostel
router.post('/', adminAuth, upload.array('images', 5), async (req, res) => {
  try {
    const images = req.files.map(file => file.filename);

    const newHostel = new Hostel({
      ...req.body,
      images,
      amenities: JSON.parse(req.body.amenities),
    });

    await newHostel.save();
    res.status(201).json({ message: 'Hostel uploaded successfully', hostel: newHostel });
  } catch (err) {
    res.status(500).json({ message: 'Error uploading hostel', error: err.message });
  }
});

// Get All Hostels (Admin View)
router.get('/', adminAuth, async (req, res) => {
  try {
    const hostels = await Hostel.find().sort({ createdAt: -1 });
    res.json(hostels);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch hostels', error: err.message });
  }
});

// Delete Hostel
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Hostel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Hostel deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete hostel', error: err.message });
  }
});

// Update Hostel
router.put('/:id', adminAuth, upload.array('images', 5), async (req, res) => {
  try {
    const updatedData = {
      ...req.body,
      amenities: JSON.parse(req.body.amenities),
    };

    if (req.files.length > 0) {
      updatedData.images = req.files.map(file => file.filename);
    }

    const updatedHostel = await Hostel.findByIdAndUpdate(req.params.id, updatedData, { new: true });
    res.json({ message: 'Hostel updated successfully', hostel: updatedHostel });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update hostel', error: err.message });
  }
});

module.exports = router;
