require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

async function seedData() {
  try {
    await connectDB();

    const hubs = [
      {
        name: 'Mumbai Central Hub',
        city: 'Mumbai',
        pincode: '400001',
        isOperational: true,
      },
      {
        name: 'Delhi North Hub',
        city: 'Delhi',
        pincode: '110001',
        isOperational: true,
      },
      {
        name: 'Bengaluru South Hub',
        city: 'Bengaluru',
        pincode: '560001',
        isOperational: true,
      },
      {
        name: 'Chennai Maintenance Hub',
        city: 'Chennai',
        pincode: '600001',
        isOperational: false,
      },
    ];

    for (const hub of hubs) {
      await Hub.updateOne(
        { pincode: hub.pincode },
        { $setOnInsert: hub },
        { upsert: true }
      );
    }

    const demoUsers = [
      {
        name: 'Demo Customer',
        email: 'customer@swiftparcel.dev',
        passwordPlain: 'customer123',
        phone: '9876543210',
        role: 'customer',
      },
      {
        name: 'Demo Agent',
        email: 'agent@swiftparcel.dev',
        passwordPlain: 'agent123',
        phone: '9876543211',
        role: 'agent',
      },
      {
        name: 'Demo Admin',
        email: 'admin@swiftparcel.dev',
        passwordPlain: 'admin123',
        phone: '9876543212',
        role: 'admin',
      },
    ];

    for (const user of demoUsers) {
      const hashedPassword = await bcrypt.hash(user.passwordPlain, 10);
      await Customer.updateOne(
        { email: user.email },
        {
          $setOnInsert: {
            name: user.name,
            email: user.email,
            password: hashedPassword,
            phone: user.phone,
            role: user.role,
          },
        },
        { upsert: true }
      );
    }

    console.log('Seed completed safely (hubs and demo accounts upserted).');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedData();
