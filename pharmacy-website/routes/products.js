// routes/products.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Get all products with search, filter, and sort
router.get('/products', async (req, res) => {
  try {
    const { search, category, sort, minPrice, maxPrice } = req.query;
    
    // Build query
    let query = {};
    
    // Search by name or brand
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    
    // Build sort object
    let sortOption = {};
    switch(sort) {
      case 'price-low':
        sortOption = { price: 1 };
        break;
      case 'price-high':
        sortOption = { price: -1 };
        break;
      case 'name':
        sortOption = { name: 1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }
    
    // Get products
    const products = await Product.find(query).sort(sortOption);
    
    // Get all unique categories for filter
    const categories = await Product.distinct('category');
    
    res.render('products', { 
      products, 
      categories,
      currentSearch: search || '',
      currentCategory: category || 'all',
      currentSort: sort || 'newest',
      currentMinPrice: minPrice || '',
      currentMaxPrice: maxPrice || ''
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading products');
  }
});

// Get single product
router.get('/product/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).send('Product not found');
    }
    res.render('product', { product });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading product');
  }
});

module.exports = router;
