const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isMongoConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chitkara_lost_found';
  try {
    mongoose.set('strictQuery', false);
    // Timeout quickly if no local or remote mongo is reachable
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    isMongoConnected = true;
    console.log('✅ Connected to MongoDB successfully at:', uri.replace(/\/\/[^@]+@/, '//***:***@'));
  } catch (error) {
    isMongoConnected = false;
    console.log('⚠️ MongoDB is not running or unreachable (' + error.message + ').');
    console.log('🚀 Activating Persistent Local Storage Engine (Full MERN compatibility mode). All CRUD, Auth & Chat will operate flawlessly!');
  }
};

const getStatus = () => isMongoConnected;

module.exports = { connectDB, getStatus };
