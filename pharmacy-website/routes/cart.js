// routes/cart.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Add item to cart (POST)
router.post('/cart/add/:id', async (req, res) => {
  try {
    const prod = await Product.findById(req.params.id);
    if (!prod) return res.status(404).send('Product not found');

    const cart = req.session.cart || { items: {}, totalQty: 0, totalPrice: 0 };

    const id = prod._id.toString();
    if (cart.items[id]) {
      cart.items[id].qty += 1;
    } else {
      cart.items[id] = {
        item: {
          _id: prod._id.toString(),
          name: prod.name,
          price: prod.price,
          image: prod.image
        },
        qty: 1
      };
    }

    cart.totalQty += 1;
    cart.totalPrice += prod.price;

    req.session.cart = cart;
    res.redirect('back');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// View cart
router.get('/cart', (req, res) => {
  const cart = req.session.cart || { items: {}, totalQty: 0, totalPrice: 0 };
  const items = Object.values(cart.items).map(i => ({
    id: i.item._id,
    name: i.item.name,
    price: i.item.price,
    qty: i.qty,
    subtotal: i.qty * i.item.price,
    image: i.item.image
  }));
  res.render('cart', { items, totalQty: cart.totalQty, totalPrice: cart.totalPrice });
});

// Remove one quantity of an item
router.post('/cart/remove/:id', (req, res) => {
  const cart = req.session.cart || { items: {}, totalQty: 0, totalPrice: 0 };
  const id = req.params.id;
  if (!cart.items[id]) return res.redirect('back');

  cart.totalQty -= 1;
  cart.totalPrice -= cart.items[id].item.price;
  cart.items[id].qty -= 1;

  if (cart.items[id].qty <= 0) delete cart.items[id];
  req.session.cart = cart;
  res.redirect('/cart');
});

// Clear an item completely
router.post('/cart/clear/:id', (req, res) => {
  const cart = req.session.cart || { items: {}, totalQty: 0, totalPrice: 0 };
  const id = req.params.id;
  if (!cart.items[id]) return res.redirect('back');

  const qty = cart.items[id].qty;
  const price = cart.items[id].item.price;
  cart.totalQty -= qty;
  cart.totalPrice -= (qty * price);
  delete cart.items[id];
  req.session.cart = cart;
  res.redirect('/cart');
});

module.exports = router;
