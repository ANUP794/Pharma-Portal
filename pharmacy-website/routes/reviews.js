// routes/reviews.js
const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Product = require('../models/Product');
const { requireAuth } = require('../middleware/auth');

// Get reviews for a product
router.get('/products/:id/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ 
      product: req.params.id, 
      status: 'approved' 
    })
      .populate('user', 'username')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add review
router.post('/products/:id/reviews', requireAuth, async (req, res) => {
  try {
    const { rating, title, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // Check if user already reviewed
    const existingReview = await Review.findOne({
      product: req.params.id,
      user: req.session.userId
    });

    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }

    const review = new Review({
      product: req.params.id,
      user: req.session.userId,
      rating,
      title,
      comment,
      status: 'pending'
    });

    await review.save();

    // Update product ratings
    const reviews = await Review.find({ product: req.params.id, status: 'approved' });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    
    await Product.findByIdAndUpdate(req.params.id, {
      averageRating: avgRating || 0,
      reviewCount: reviews.length
    });

    res.redirect(`/product/${req.params.id}`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark review as helpful
router.post('/reviews/:id/helpful', requireAuth, async (req, res) => {
  try {
    await Review.findByIdAndUpdate(req.params.id, { $inc: { helpful: 1 } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

