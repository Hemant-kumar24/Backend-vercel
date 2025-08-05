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
  image: String, // stores filename like 1690999-pg.jpg
}, { timestamps: true });

module.exports = mongoose.model('Hostel', hostelSchema);
