const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/authMiddleware");
const {
  createOrder,
  verifyPayment,
} = require("../controllers/paymentController");

router.post("/order", verifyToken, createOrder);
router.post("/verify", verifyToken, verifyPayment);


module.exports = router;
