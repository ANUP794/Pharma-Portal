// routes/wishlist.js
const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const { requireAuth } = require('../middleware/auth');

// Get user wishlist
router.get('/wishlist', requireAuth, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.session.userId })
      .populate('products');
    
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.session.userId, products: [] });
      await wishlist.save();
    }

    res.render('wishlist', { wishlist: wishlist.products });
  } catch (err) {
    res.status(500).send('Error loading wishlist');
  }
});

// Add to wishlist
router.post('/wishlist/add/:id', requireAuth, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.session.userId });
    
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.session.userId, products: [] });
    }

    if (!wishlist.products.includes(req.params.id)) {
      wishlist.products.push(req.params.id);
      await wishlist.save();
    }

    res.redirect('back');
  } catch (err) {
    res.status(500).send('Error adding to wishlist');
  }
});

// Remove from wishlist
router.post('/wishlist/remove/:id', requireAuth, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.session.userId });
    if (wishlist) {
      wishlist.products = wishlist.products.filter(
        p => p.toString() !== req.params.id
      );
      await wishlist.save();
    }
    res.redirect('back');
  } catch (err) {
    res.status(500).send('Error removing from wishlist');
  }
});

module.exports = router;

