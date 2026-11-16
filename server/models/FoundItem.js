const mongoose = require('mongoose');

const foundItemSchema = new mongoose.Schema({
  finder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  finderName: { type: String },
  finderEmail: { type: String },
  finderPhone: { type: String },
  title: {
    type: String,
    required: [true, 'Item name/type is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Electronics & Gadgets',
      'ID Card & Documents',
      'Bags & Backpacks',
      'Books & Stationery',
      'Bottles & Lunchboxes',
      'Keys & Access Cards',
      'Wallets & Purses',
      'Clothing & Accessories',
      'Other Belongings'
    ]
  },
  foundLocation: {
    type: String,
    required: [true, 'Location where item was found is required']
  },
  dateFound: {
    type: Date,
    required: [true, 'Date found is required'],
    default: Date.now
  },
  approxTime: {
    type: String,
    default: ''
  },
  color: {
    type: String,
    required: [true, 'Color is required']
  },
  brand: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  custodyStatus: {
    type: String,
    enum: ['With Finder', 'Submitted at Department Reception', 'Submitted at Main Gate Security', 'Submitted at Library Helpdesk'],
    default: 'With Finder'
  },
  imageUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['available', 'in_discussion', 'returned'],
    default: 'available'
  },
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FoundItem', foundItemSchema);
