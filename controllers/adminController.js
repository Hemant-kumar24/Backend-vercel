const Admin = require('../models/Admin');

// Get admin profile
const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-password');
    
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    
    res.json(admin);
  } catch (error) {
    console.error('Error fetching admin profile:', error);
    res.status(500).json({ message: 'Server error while fetching admin profile' });
  }
};

// Update admin profile
const updateAdminProfile = async (req, res) => {
  try {
    const { name, phone, address, city, email } = req.body;
    
    const admin = await Admin.findById(req.admin.id);
    
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    
    // Update fields if provided
    if (name) admin.name = name;
    if (phone) admin.phone = phone;
    if (address) admin.address = address;
    if (city) admin.city = city;
    if (email) admin.email = email;
    
    await admin.save();
    
    // Return admin without password
    const updatedAdmin = await Admin.findById(req.admin.id).select('-password');
    
    res.json({ 
      message: 'Profile updated successfully', 
      admin: updatedAdmin 
    });
  } catch (error) {
    console.error('Error updating admin profile:', error);
    res.status(500).json({ message: 'Server error while updating admin profile' });
  }
};

module.exports = {
  getAdminProfile,
  updateAdminProfile,
};