/* show-products.js - lists products and their image field from MongoDB */
const mongoose = require('mongoose');
const Product = require('./models/Product');
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pharmacy-demo';

async function run() {
  try {
    await mongoose.connect(MONGO);
    console.log('Connected to DB');
    const docs = await Product.find().select('name image').lean();
    console.log('Products in DB (name -> image):');
    docs.forEach(d => console.log('-', d.name, '->', d.image));
    process.exit();
  } catch (e) {
    console.error('ERROR:', e);
    process.exit(1);
  }
}
run();
