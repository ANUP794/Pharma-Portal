// server.js (FULL file - paste & replace your existing server.js)
require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const app = express();

/* ------------------ MongoDB ------------------ */
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pharmacy-demo';
mongoose.connect(MONGO)
  .then(() => console.log('Mongo connected'))
  .catch(err => console.error('Mongo connection error:', err));

/* ------------------ View engine + static ------------------ */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

/* ------------------ Body parsers ------------------ */
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ------------------ Request logger ------------------ */
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});

/* ------------------ Session (express-session + connect-mongo) ------------------ */
app.use(session({
  secret: process.env.SESSION_SECRET || 'somesecret123',
  resave: false,
  saveUninitialized: true,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI || MONGO,
    // optional settings:
    ttl: 24 * 60 * 60 // 1 day in seconds
  }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day in ms
}));

/* ------------------ Cart helper middleware ------------------ */
/* This middleware ensures req.session.cart exists and exposes cartCount to views */
app.use((req, res, next) => {
  if (!req.session.cart) {
    req.session.cart = { items: {}, totalQty: 0, totalPrice: 0 };
  }
  // expose cart count to all EJS views as `cartCount`
  res.locals.cartCount = req.session.cart.totalQty || 0;
  // expose user data to all views
  res.locals.userId = req.session.userId || null;
  res.locals.username = req.session.username || null;
  res.locals.isAdmin = req.session.isAdmin || false;
  next();
});

/* ------------------ Routes ------------------ */
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const orderRoutes = require('./routes/orders');
const profileRoutes = require('./routes/profile');
const reviewRoutes = require('./routes/reviews');
const wishlistRoutes = require('./routes/wishlist');
const couponRoutes = require('./routes/coupons');
const prescriptionRoutes = require('./routes/prescriptions');

// mount routes
app.use('/', productRoutes);
app.use('/', cartRoutes);
app.use('/', authRoutes);
app.use('/', adminRoutes);
app.use('/', orderRoutes);
app.use('/', profileRoutes);
app.use('/', reviewRoutes);
app.use('/', wishlistRoutes);
app.use('/', couponRoutes);
app.use('/', prescriptionRoutes);

/* ------------------ Home route (redirect to products) ------------------ */
app.get('/', (req, res) => {
  res.redirect('/products');
});

/* ------------------ Start server ------------------ */
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
