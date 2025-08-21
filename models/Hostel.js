const mongoose = require('mongoose');

const hostelSchema = new mongoose.Schema({
  propertyTitle: String,
  propertyType: String,
  description: String,
  address: String,
  city: String,
  nearbyCollege: String,
  monthlyRent: String,
  securityDeposit: String,
  genderPreference: String,
  totalRooms: String,
  availableRooms: String,
  amenities: [String],
  image: String, // stores Cloudinary URL
  
  // Owner Information (can be provided directly or fetched from Admin)
  ownerName: String,
  ownerEmail: String,
  ownerPhone: String,
  
  // Reference to Admin (Owner)
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
}, { timestamps: true });

module.exports = mongoose.model('Hostel', hostelSchema);
