// routes/admin.js
const express = require('express');
const router = express.Router();

// minimal login GET for quick test
router.get('/admin/login', (req, res) => {
  // quick test: render a tiny page if ejs not required
  if (req.app.get('view engine')) {
    return res.render('admin/login', { error: null });
  } else {
    return res.send('<h3>Admin login route works</h3><p>Install and configure views to render EJS.</p>');
  }
});

module.exports = router;
