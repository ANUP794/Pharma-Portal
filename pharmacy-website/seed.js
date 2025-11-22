// seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pharmacy-demo';

const data = [
  // Pain Relief
  { name: 'Paracetamol 500mg', brand: 'ABC Pharma', description: 'Pain reliever and fever reducer', price: 40, stock: 100, image: '/img/paracetamol.jpg', category: 'Pain Relief' },
  { name: 'Ibuprofen 400mg', brand: 'MediCare', description: 'Anti-inflammatory pain reliever', price: 55, stock: 75, image: '/img/ibuprofen.jpg', category: 'Pain Relief' },
  { name: 'Aspirin 100mg', brand: 'HealthFirst', description: 'Blood thinner and pain reliever', price: 35, stock: 90, image: '/img/aspirin.jpg', category: 'Pain Relief' },
  
  // Cough & Cold
  { name: 'Cough Syrup 100ml', brand: 'HealthCo', description: 'For dry and wet cough', price: 120, stock: 50, image: '/img/cough.jpg', category: 'Cough & Cold' },
  { name: 'Vicks Vaporub 50g', brand: 'Vicks', description: 'Topical decongestant', price: 95, stock: 60, image: '/img/vicks.jpg', category: 'Cough & Cold' },
  { name: 'Cold & Flu Tablets', brand: 'ColdRelief', description: 'Multi-symptom cold relief', price: 85, stock: 45, image: '/img/cold-tablets.jpg', category: 'Cough & Cold' },
  
  // Supplements
  { name: 'Vitamin C 500mg', brand: 'NutriPlus', description: 'Immunity booster', price: 200, stock: 80, image: '/img/vitc.jpg', category: 'Supplements' },
  { name: 'Vitamin D3 1000IU', brand: 'SunVit', description: 'Bone health and immunity', price: 250, stock: 65, image: '/img/vitd.jpg', category: 'Supplements' },
  { name: 'Multivitamin Tablets', brand: 'VitaMax', description: 'Complete daily nutrition', price: 300, stock: 70, image: '/img/multivitamin.jpg', category: 'Supplements' },
  { name: 'Calcium 500mg', brand: 'BoneStrong', description: 'Bone and teeth health', price: 180, stock: 55, image: '/img/calcium.jpg', category: 'Supplements' },
  
  // Digestive Health
  { name: 'Antacid Tablets', brand: 'DigestEase', description: 'For acidity and heartburn', price: 45, stock: 85, image: '/img/antacid.jpg', category: 'Digestive Health' },
  { name: 'Digestive Enzymes', brand: 'EnzymePro', description: 'Aids digestion', price: 150, stock: 40, image: '/img/enzymes.jpg', category: 'Digestive Health' },
  
  // Skin Care
  { name: 'Antiseptic Cream', brand: 'HealFast', description: 'For cuts and wounds', price: 60, stock: 95, image: '/img/antiseptic.jpg', category: 'Skin Care' },
  { name: 'Moisturizing Lotion', brand: 'SkinCare', description: 'Dry skin relief', price: 110, stock: 50, image: '/img/lotion.jpg', category: 'Skin Care' },
  
  // First Aid
  { name: 'Bandages Pack', brand: 'FirstAid', description: 'Assorted bandages', price: 75, stock: 100, image: '/img/bandages.jpg', category: 'First Aid' },
  { name: 'Thermometer Digital', brand: 'TempCheck', description: 'Digital body thermometer', price: 350, stock: 30, image: '/img/thermometer.jpg', category: 'First Aid' }
];

mongoose.connect(MONGO)
  .then(async () => {
    console.log('Connected to Mongo');
    await Product.deleteMany({});
    await Product.insertMany(data);
    console.log('Seeded products');
    process.exit();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
