// routes/profile.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

// Profile - GET
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.redirect('/login');
    }
    res.render('profile', { user, error: null, success: null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading profile');
  }
});

// Update profile - POST
router.post('/profile', requireAuth, async (req, res) => {
  try {
    const { fullName, phone, street, city, state, zipCode } = req.body;

    await User.findByIdAndUpdate(req.session.userId, {
      fullName,
      phone,
      address: {
        street,
        city,
        state,
        zipCode
      }
    });

    res.render('profile', { 
      user: await User.findById(req.session.userId),
      error: null,
      success: 'Profile updated successfully!' 
    });
  } catch (err) {
    console.error(err);
    const user = await User.findById(req.session.userId);
    res.render('profile', { 
      user,
      error: 'Error updating profile',
      success: null 
    });
  }
});

module.exports = router;

