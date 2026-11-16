const mongoose = require('mongoose');

const messageSubSchema = new mongoose.Schema({
  senderId: {
    type: String,
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  isVerificationProof: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const chatSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true
  },
  foundItemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoundItem'
  },
  lostItemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LostItem'
  },
  itemTitle: {
    type: String,
    default: ''
  },
  itemCategory: {
    type: String,
    default: ''
  },
  finderId: {
    type: String,
    required: true
  },
  finderName: {
    type: String,
    required: true
  },
  ownerId: {
    type: String,
    required: true
  },
  ownerName: {
    type: String,
    required: true
  },
  messages: [messageSubSchema],
  isReturned: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Chat', chatSchema);
