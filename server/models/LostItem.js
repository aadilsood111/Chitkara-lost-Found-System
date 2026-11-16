const mongoose = require('mongoose');

const lostItemSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: { type: String },
  userEmail: { type: String },
  userPhone: { type: String },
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
  // The 3 suspected places where the user thinks they might have lost it on campus
  suspectedLocations: {
    type: [String],
    validate: {
      validator: function(val) {
        return Array.isArray(val) && val.length > 0;
      },
      message: 'Please provide at least one suspected location (up to 3)'
    },
    required: true
  },
  primaryLocation: {
    type: String,
    default: ''
  },
  dateLost: {
    type: Date,
    required: [true, 'Date lost is required'],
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
  uniqueIdentifyingMarks: {
    type: String,
    default: '' // e.g. stickers, scratch on corner, keychain
  },
  imageUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['open', 'in_discussion', 'resolved', 'cancelled'],
    default: 'open'
  },
  resolvedWith: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoundItem',
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('LostItem', lostItemSchema);
