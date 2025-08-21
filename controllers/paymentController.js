const crypto = require("crypto");
const Admin = require("../models/Admin");
const razorpay = require("../config/razorpay"); // ✅ use existing instance

const createOrder = async (req, res) => {
  try {
    const options = {
      amount: 99 * 100, // ₹4999 in paise
      currency: "INR",
      receipt: `order_rcptid_${Date.now()}`,
    };
    const order = await razorpay.orders.create(options);
    res.status(200).json(order);
  } catch (err) {
    console.error("Order creation error:", err);
    res.status(500).json({ message: "Failed to create Razorpay order" });
  }
};

const verifyPayment = async (req, res) => {
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_SECRET) // ✅ Match with your config
    .update(body)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({ message: "Invalid signature" });
  }

  try {
    const adminId = req.admin._id || req.admin.id;
    console.log("Admin ID for subscription:", adminId);
    
    const updatedAdmin = await Admin.findByIdAndUpdate(adminId, {
      isSubscribed: true,
      subscriptionDate: new Date(),
    }, { new: true });

    if (!updatedAdmin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    console.log("Subscription updated successfully for admin:", updatedAdmin.name);
    res.status(200).json({ 
      message: "Payment verified and subscription updated",
      admin: {
        name: updatedAdmin.name,
        email: updatedAdmin.email,
        isSubscribed: updatedAdmin.isSubscribed,
        subscriptionDate: updatedAdmin.subscriptionDate
      }
    });
  } catch (err) {
    console.error("Subscription update failed:", err);
    res.status(500).json({ message: "Failed to update subscription" });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
};
