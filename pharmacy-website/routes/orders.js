// routes/orders.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { requireAuth } = require('../middleware/auth');
const { sendOrderConfirmation } = require('../config/email');
const { createRazorpayOrder, ensureRazorpay } = require('../config/payment');

// Checkout - GET
router.get('/checkout', requireAuth, (req, res) => {
  const cart = req.session.cart || { items: {}, totalQty: 0, totalPrice: 0 };
  
  if (cart.totalQty === 0) {
    return res.redirect('/cart');
  }

  // Detect if online payment is available (Razorpay configured)
  const onlinePaymentAvailable = !!ensureRazorpay();

  res.render('checkout', { 
    cart,
    error: null,
    onlinePaymentAvailable
  });
});

// Create order - POST
router.post('/orders', requireAuth, async (req, res) => {
  try {
    const cart = req.session.cart || { items: {}, totalQty: 0, totalPrice: 0 };

    if (cart.totalQty === 0) {
      return res.redirect('/cart');
    }

    const { paymentMethod, street, city, state, zipCode } = req.body;

    // Prepare order items
    const items = [];
    for (const [productId, item] of Object.entries(cart.items)) {
      const product = await Product.findById(productId);
      if (!product) continue;

      items.push({
        product: productId,
        name: item.item.name,
        price: item.item.price,
        quantity: item.qty,
        subtotal: item.qty * item.item.price
      });
    }

    // Calculate discount if coupon applied
    let discountAmount = 0;
    let finalPrice = cart.totalPrice;
    let couponId = null;

    if (req.body.couponCode) {
      const coupon = await Coupon.findOne({ code: req.body.couponCode.toUpperCase() });
      if (coupon && coupon.isActive) {
        if (coupon.discountType === 'percentage') {
          discountAmount = (cart.totalPrice * coupon.discountValue) / 100;
          if (coupon.maxDiscount) {
            discountAmount = Math.min(discountAmount, coupon.maxDiscount);
          }
        } else {
          discountAmount = coupon.discountValue;
        }
        finalPrice = cart.totalPrice - discountAmount;
        couponId = coupon._id;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    // Create order
    const order = new Order({
      user: req.session.userId,
      items,
      totalQty: cart.totalQty,
      totalPrice: cart.totalPrice,
      discountAmount,
      finalPrice,
      coupon: couponId,
      shippingAddress: {
        street,
        city,
        state,
        zipCode
      },
      paymentMethod: paymentMethod || 'Cash on Delivery',
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'pending' : 'pending'
    });

    await order.save();

    // Handle payment gateway if online payment
    if (paymentMethod !== 'Cash on Delivery' && paymentMethod !== 'COD') {
      try {
        const razorpayOrder = await createRazorpayOrder(finalPrice, order._id);
        return res.render('payment', { order, razorpayOrder, paymentMethod });
      } catch (err) {
        console.error('Payment error:', err);
        // Fallback: mark as COD when payment not configured
        order.paymentMethod = 'Cash on Delivery';
        await order.save();
      }
    }

    // Send confirmation email
    const user = await require('../models/User').findById(req.session.userId);
    if (user && user.email) {
      await sendOrderConfirmation(user.email, order);
    }

    // Clear cart
    req.session.cart = { items: {}, totalQty: 0, totalPrice: 0 };

    res.redirect(`/orders/${order._id}`);
  } catch (err) {
    console.error(err);
    res.render('checkout', { 
      cart: req.session.cart,
      error: 'Error creating order. Please try again.',
      onlinePaymentAvailable: !!ensureRazorpay()
    });
  }
});

// View order - GET
router.get('/orders/:id', requireAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'username email')
      .populate('items.product');

    if (!order) {
      return res.status(404).send('Order not found');
    }

    // Check if user owns this order or is admin
    if (order.user._id.toString() !== req.session.userId && !req.session.isAdmin) {
      return res.status(403).send('Access denied');
    }

    res.render('order-detail', { order });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading order');
  }
});

// Order history - GET
router.get('/orders', requireAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.session.userId })
      .sort({ createdAt: -1 })
      .populate('items.product');

    res.render('orders', { orders });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading orders');
  }
});

module.exports = router;

