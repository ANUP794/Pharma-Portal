// middleware/auth.js
// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session.userId) {
    return next();
  }
  req.session.returnTo = req.originalUrl;
  res.redirect('/login');
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.session.userId && req.session.isAdmin) {
    return next();
  }
  res.status(403).send('Access denied. Admin only.');
};

module.exports = { requireAuth, requireAdmin };

