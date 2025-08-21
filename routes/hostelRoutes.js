const express = require('express');
const router = express.Router();
const { createHostel, getAllHostels, getHostelById, deleteHostel, updateHostel } = require('../controllers/hostelController');
const upload = require('../middlewares/upload');
const adminAuth = require('../middlewares/adminAuth');

// Test endpoint for Cloudinary upload
router.post('/test-upload', upload.single('image'), (req, res) => {
  try {
    console.log('🧪 Test upload - File info:', req.file);
    if (req.file) {
      res.json({ 
        message: 'Test upload successful', 
        file: {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          cloudinaryUrl: req.file.path,
          publicId: req.file.public_id
        }
      });
    } else {
      res.status(400).json({ message: 'No file uploaded' });
    }
  } catch (error) {
    console.error('Test upload error:', error);
    res.status(500).json({ message: 'Test upload failed', error: error.message });
  }
});

router.post('/', adminAuth, upload.single('image'), createHostel); // public admin route still uses adminAuth
router.get('/', getAllHostels);
router.get('/:id', getHostelById); // Get single hostel by ID
router.delete('/:id', adminAuth, deleteHostel);
router.put('/:id', adminAuth, upload.single('image'), updateHostel);

module.exports = router;
