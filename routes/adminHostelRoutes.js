const express = require('express');
const router = express.Router();
const adminAuth = require('../middlewares/adminAuth');
const Hostel = require('../models/Hostel');
const Admin = require('../models/Admin');
const upload = require('../middlewares/upload'); // Updated to use Cloudinary upload

// Create Hostel (requires active subscription)
router.post('/', adminAuth, upload.single('image'), async (req, res) => {
  try {
    const imageUrl = req.file ? req.file.path : '';
    const adminId = req.admin.id;

    // Fetch admin details
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    // Enforce subscription
    if (!admin.isSubscribed) {
      return res.status(402).json({ message: 'Subscription required to upload hostels' });
    }

    // Parse amenities safely (supports JSON string or array; defaults to [])
    let amenitiesParsed = [];
    if (typeof req.body.amenities !== 'undefined') {
      try {
        amenitiesParsed = Array.isArray(req.body.amenities)
          ? req.body.amenities
          : JSON.parse(req.body.amenities || '[]');
      } catch (e) {
        return res.status(400).json({ message: 'Invalid amenities format. Expect array or JSON string.' });
      }
    }

    const newHostel = new Hostel({
      ...req.body,
      image: imageUrl, // Store single Cloudinary URL
      amenities: amenitiesParsed,
      ownerId: adminId, // Add owner reference
      // Use provided owner details or fall back to admin details
      ownerName: req.body.ownerName || admin.name,
      ownerEmail: req.body.ownerEmail || admin.email,
      ownerPhone: req.body.ownerPhone || admin.phone,
    });

    await newHostel.save();
    res.status(201).json({ message: 'Hostel uploaded successfully', hostel: newHostel });
  } catch (err) {
    console.error('Error uploading hostel:', err);
    res.status(500).json({ message: 'Error uploading hostel', error: err.message });
  }
});

// Get All Hostels (Admin View)
router.get('/', adminAuth, async (req, res) => {
  try {
    const hostels = await Hostel.find({ ownerId: req.admin.id })
      .populate('ownerId', 'name email phone address city')
      .sort({ createdAt: -1 });
    
    // Merge owner details for each hostel
    const hostelsWithOwnerDetails = hostels.map(hostel => {
      let finalHostel = hostel.toObject();
      
      if (hostel.ownerId) {
        const owner = hostel.ownerId;
        
        // Use owner details from Admin if not present in hostel
        if (!finalHostel.ownerName && owner.name) {
          finalHostel.ownerName = owner.name;
        }
        if (!finalHostel.ownerEmail && owner.email) {
          finalHostel.ownerEmail = owner.email;
        }
        if (!finalHostel.ownerPhone && owner.phone) {
          finalHostel.ownerPhone = owner.phone;
        }
        
        // Add additional owner details from Admin
        finalHostel.ownerDetails = {
          name: owner.name,
          email: owner.email,
          phone: owner.phone,
          address: owner.address,
          city: owner.city
        };
      }
      
      return finalHostel;
    });
    
    res.json(hostelsWithOwnerDetails);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch hostels', error: err.message });
  }
});

// Delete Hostel (owner-restricted)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const deleted = await Hostel.findOneAndDelete({ _id: req.params.id, ownerId: req.admin.id });
    if (!deleted) {
      return res.status(404).json({ message: 'Hostel not found or not owned by this admin' });
    }
    res.json({ message: 'Hostel deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete hostel', error: err.message });
  }
});

// Update Hostel (partial updates supported)
router.put('/:id', adminAuth, upload.single('image'), async (req, res) => {
  try {
    const updatedData = { ...req.body };

    // Parse amenities only if present
    if (typeof req.body.amenities !== 'undefined') {
      try {
        updatedData.amenities = Array.isArray(req.body.amenities)
          ? req.body.amenities
          : JSON.parse(req.body.amenities);
      } catch (e) {
        return res.status(400).json({ message: 'Invalid amenities format. Expect array or JSON string.' });
      }
    }

    if (req.file) {
      updatedData.image = req.file.path; // Store Cloudinary URL
    }

    const updatedHostel = await Hostel.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.admin.id }, // ensure owner can only update their own hostel
      updatedData,
      { new: true }
    );

    if (!updatedHostel) {
      return res.status(404).json({ message: 'Hostel not found or not owned by this admin' });
    }

    res.json({ message: 'Hostel updated successfully', hostel: updatedHostel });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update hostel', error: err.message });
  }
});

// Update only seats (availableRooms/totalRooms)
router.patch('/:id/seats', adminAuth, async (req, res) => {
  try {
    const { availableRooms, totalRooms } = req.body;

    const update = {};
    if (typeof availableRooms !== 'undefined') update.availableRooms = availableRooms;
    if (typeof totalRooms !== 'undefined') update.totalRooms = totalRooms;

    const updatedHostel = await Hostel.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.admin.id },
      update,
      { new: true }
    );

    if (!updatedHostel) {
      return res.status(404).json({ message: 'Hostel not found or not owned by this admin' });
    }

    res.json({ message: 'Seats updated successfully', hostel: updatedHostel });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update seats', error: err.message });
  }
});

module.exports = router;
