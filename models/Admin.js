const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'admin' },

  // Subscription fields
  isSubscribed: {
    type: Boolean,
    default: false,
  },
  subscriptionDate: {
    type: Date,
  },
}, { timestamps: true });

// Check if already compiled
const Admin = mongoose.models.Admin || mongoose.model('Admin', adminSchema);

module.exports = Admin;
