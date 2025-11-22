// routes/prescriptions.js
const express = require('express');
const router = express.Router();
const Prescription = require('../models/Prescription');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { uploadPrescription } = require('../middleware/upload');

// Upload prescription
router.post('/prescriptions/upload', requireAuth, uploadPrescription, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send('No file uploaded');
    }

    const prescription = new Prescription({
      user: req.session.userId,
      image: `/uploads/prescriptions/${req.file.filename}`,
      status: 'pending'
    });

    await prescription.save();
    res.redirect('/prescriptions');
  } catch (err) {
    res.status(500).send('Error uploading prescription');
  }
});

// Get user prescriptions
router.get('/prescriptions', requireAuth, async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ user: req.session.userId })
      .sort({ createdAt: -1 });
    res.render('prescriptions', { prescriptions });
  } catch (err) {
    res.status(500).send('Error loading prescriptions');
  }
});

// Admin: Verify prescription
router.post('/admin/prescriptions/:id/verify', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    await Prescription.findByIdAndUpdate(req.params.id, {
      status,
      verifiedBy: req.session.userId
    });
    res.redirect('/admin/prescriptions');
  } catch (err) {
    res.status(500).send('Error updating prescription');
  }
});

module.exports = router;

