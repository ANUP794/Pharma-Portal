// models/Coupon.js
const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  description: String,
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true
  },
  discountValue: {
    type: Number,
    required: true,
    min: 0
  },
  minPurchase: { type: Number, default: 0 },
  maxDiscount: Number, // For percentage discounts
  expiryDate: Date,
  usageLimit: Number, // Total usage limit
  usedCount: { type: Number, default: 0 },
  userLimit: { type: Number, default: 1 }, // Per user limit
  isActive: { type: Boolean, default: true },
  applicableCategories: [String]
}, { timestamps: true });

module.exports = mongoose.model('Coupon', couponSchema);

