// safe-map-images.js  — only fixes missing images, keeps existing valid ones
const mongoose = require('mongoose');
const Product = require('./models/Product');
const fs = require('fs');
const path = require('path');

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pharmacy-demo';
const IMGPATH = path.join(__dirname, 'public', 'img');

async function run() {
  await mongoose.connect(MONGO);
  const files = fs.readdirSync(IMGPATH).filter(f => !f.startsWith('.')).sort();
  console.log('Files found:', files.length);

  const products = await Product.find().sort({ name: 1 });
  console.log('Products found:', products.length);

  const avail = new Set(files.map(f => '/img/' + f));

  let idx = 0;

  for (const p of products) {
    const curr = p.image;
    const existsOnDisk = typeof curr === 'string' && avail.has(curr);

    if (existsOnDisk) {
      console.log('OK:', p.name, '->', curr);
      continue;
    }

    if (idx >= files.length) {
      console.warn('No more image files to assign for', p.name);
      continue;
    }

    const pick = files[idx++];
    p.image = '/img/' + pick;
    await p.save();
    console.log('Fixed:', p.name, '->', p.image);
  }

  console.log('Safe mapping done');
  process.exit();
}

run().catch(err => { console.error(err); process.exit(1); });
