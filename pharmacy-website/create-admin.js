// create-admin.js - Script to create an admin user
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pharmacy-demo';

const createAdmin = async () => {
  try {
    await mongoose.connect(MONGO);
    console.log('Connected to MongoDB');

    const args = process.argv.slice(2);
    if (args.length < 3) {
      console.log('Usage: node create-admin.js <username> <email> <password>');
      process.exit(1);
    }

    const [username, email, password] = args;

    // Check if admin already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      console.log('User already exists. Updating to admin...');
      existingUser.isAdmin = true;
      await existingUser.save();
      console.log('User updated to admin successfully!');
    } else {
      const admin = new User({
        username,
        email,
        password,
        isAdmin: true
      });
      await admin.save();
      console.log('Admin user created successfully!');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

createAdmin();

