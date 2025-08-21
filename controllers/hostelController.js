const Hostel = require('../models/Hostel');
const Admin = require('../models/Admin');
const { cloudinary, getPublicIdFromUrl } = require('../utils/cloudinary');

const createHostel = async (req, res) => {
  try {
    console.log('📝 Request body:', req.body);
    console.log('📁 Request file:', req.file);
    console.log('👤 Admin from token:', req.admin);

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
      ownerName,
      ownerEmail,
      ownerPhone,
    } = req.body;

    // Get admin ID from the authenticated user
    const adminId = req.admin.id;

    // Fetch admin details to get owner information
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    // Use provided owner details or fall back to admin details
    const finalOwnerName = ownerName || admin.name;
    const finalOwnerEmail = ownerEmail || admin.email;
    const finalOwnerPhone = ownerPhone || admin.phone;

    // Update admin with owner details if they were provided and not already stored
    if (ownerPhone && !admin.phone) {
      admin.phone = ownerPhone;
    }
    if (address && !admin.address) {
      admin.address = address;
    }
    if (city && !admin.city) {
      admin.city = city;
    }
    
    // Save updated admin details
    await admin.save();

    // Get Cloudinary URL instead of filename
    const imageUrl = req.file ? req.file.path : '';
    console.log('🖼️ Image URL from Cloudinary:', imageUrl);

    // Enforce subscription
    if (!admin.isSubscribed) {
      return res.status(402).json({ message: 'Subscription required to upload hostels' });
    }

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
      image: imageUrl, // Store Cloudinary URL
      ownerId: adminId, // Store reference to admin
      ownerName: finalOwnerName,
      ownerEmail: finalOwnerEmail,
      ownerPhone: finalOwnerPhone,
    });

    await newHostel.save();
    console.log('✅ Hostel saved successfully');
    res.status(201).json({ message: 'Hostel uploaded successfully ✅', hostel: newHostel });
  } catch (error) {
    console.error('❌ Error uploading hostel:');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Full error:', JSON.stringify(error, null, 2));
    
    res.status(500).json({ 
      message: 'Server error while uploading hostel',
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

const getAllHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find().populate('ownerId', 'name email phone address city');
    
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
  } catch (error) {
    console.error('Error fetching hostels:', error);
    res.status(500).json({ message: 'Server error while fetching hostels' });
  }
};

const getHostelById = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id).populate('ownerId', 'name email phone address city');
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    // Merge owner details from Admin model if not present in hostel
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
    
    res.json(finalHostel);
  } catch (error) {
    console.error('Error fetching hostel:', error);
    res.status(500).json({ message: 'Server error while fetching hostel' });
  }
};

const deleteHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id);
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    // Delete image from Cloudinary if it exists
    if (hostel.image) {
      const publicId = getPublicIdFromUrl(hostel.image);
      if (publicId) {
        await cloudinary.uploader.destroy(publicId);
      }
    }

    await Hostel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Hostel deleted successfully' });
  } catch (error) {
    console.error('Error deleting hostel:', error);
    res.status(500).json({ message: 'Server error while deleting hostel' });
  }
};

const updateHostel = async (req, res) => {
  try {
    const updatedFields = req.body;
    
    // If new image is uploaded
    if (req.file) {
      // Get the old hostel to delete previous image
      const oldHostel = await Hostel.findById(req.params.id);
      
      // Delete old image from Cloudinary if it exists
      if (oldHostel && oldHostel.image) {
        const publicId = getPublicIdFromUrl(oldHostel.image);
        if (publicId) {
          await cloudinary.uploader.destroy(publicId);
        }
      }
      
      // Set new Cloudinary URL
      updatedFields.image = req.file.path;
    }
    
    if (updatedFields.amenities) {
      updatedFields.amenities = JSON.parse(updatedFields.amenities);
    }
    
    const hostel = await Hostel.findByIdAndUpdate(req.params.id, updatedFields, { new: true });
    res.json({ message: 'Hostel updated successfully', hostel });
  } catch (error) {
    console.error('Error updating hostel:', error);
    res.status(500).json({ message: 'Server error while updating hostel' });
  }
};

module.exports = {
  createHostel,
  getAllHostels,
  getHostelById,
  deleteHostel,
  updateHostel,
};
