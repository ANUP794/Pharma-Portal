// routes/coupons.js
const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Validate coupon
router.post('/coupons/validate', requireAuth, async (req, res) => {
  try {
    const { code, totalAmount } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon || !coupon.isActive) {
      return res.json({ valid: false, message: 'Invalid coupon code' });
    }

    if (coupon.expiryDate && new Date() > coupon.expiryDate) {
      return res.json({ valid: false, message: 'Coupon has expired' });
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.json({ valid: false, message: 'Coupon usage limit reached' });
    }

    if (totalAmount < coupon.minPurchase) {
      return res.json({ 
        valid: false, 
        message: `Minimum purchase of ₹${coupon.minPurchase} required` 
      });
    }

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (totalAmount * coupon.discountValue) / 100;
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else {
      discount = coupon.discountValue;
    }

    res.json({
      valid: true,
      discount: discount,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Create coupon
router.post('/admin/coupons', requireAdmin, async (req, res) => {
  try {
    const coupon = new Coupon(req.body);
    coupon.code = coupon.code.toUpperCase();
    await coupon.save();
    res.redirect('/admin/coupons');
  } catch (err) {
    res.status(500).send('Error creating coupon');
  }
});

module.exports = router;

