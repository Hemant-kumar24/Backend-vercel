const Hostel = require('../models/Hostel');

const createHostel = async (req, res) => {
  try {
    const {
      propertyTitle,
      propertyType,
      description,
      address,
      city,
      nearbyCollege,
      monthlyRent,
      securityDeposit,
      genderPreference,
      totalRooms,
      availableRooms,
      amenities,
    } = req.body;

    const imagePath = req.file ? req.file.filename : ''; // save only filename

    const newHostel = new Hostel({
      propertyTitle,
      propertyType,
      description,
      address,
      city,
      nearbyCollege,
      monthlyRent,
      securityDeposit,
      genderPreference,
      totalRooms,
      availableRooms,
      amenities: JSON.parse(amenities),
      image: imagePath,
    });

    await newHostel.save();
    res.status(201).json({ message: 'Hostel uploaded successfully ✅', hostel: newHostel });
  } catch (error) {
    console.error('Error uploading hostel:', error);
    res.status(500).json({ message: 'Server error while uploading hostel' });
  }
};

const getAllHostels = async (req, res) => {
  const hostels = await Hostel.find();
  res.json(hostels);
};

const deleteHostel = async (req, res) => {
  await Hostel.findByIdAndDelete(req.params.id);
  res.json({ message: 'Hostel deleted' });
};

const updateHostel = async (req, res) => {
  const updatedFields = req.body;
  if (req.file) updatedFields.image = req.file.filename;
  if (updatedFields.amenities) {
    updatedFields.amenities = JSON.parse(updatedFields.amenities);
  }
  const hostel = await Hostel.findByIdAndUpdate(req.params.id, updatedFields, { new: true });
  res.json({ message: 'Hostel updated', hostel });
};

module.exports = {
  createHostel,
  getAllHostels,
  deleteHostel,
  updateHostel,
};
