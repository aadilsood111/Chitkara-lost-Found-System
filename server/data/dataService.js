const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { getStatus } = require('../config/db');
const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Chat = require('../models/Chat');
const OTP = require('../models/OTP');

const DATA_FILE = path.join(__dirname, 'store.json');

// Initialize with ZERO fake data and only the verified Administrator account
const getInitialData = () => {
  const adminPasswordHash = bcrypt.hashSync('1234567890', 10);
  return {
    users: [
      {
        id: 'admin_01',
        _id: 'admin_01',
        name: 'Chitkara System Administrator',
        rollNumber: 'ADMIN001',
        email: 'admin@chitkara.edu.in',
        department: 'University Administration & Security (Rajpura)',
        phoneNumber: '01762507084',
        password: adminPasswordHash,
        role: 'admin',
        createdAt: new Date().toISOString()
      }
    ],
    lostItems: [],
    foundItems: [],
    chats: [],
    otps: []
  };
};

const readLocalData = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initial = getInitialData();
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    
    // Ensure admin exists in users list
    if (!parsed.users || !parsed.users.some(u => u.email === 'admin@chitkara.edu.in')) {
      const adminPasswordHash = bcrypt.hashSync('1234567890', 10);
      parsed.users = parsed.users || [];
      parsed.users.unshift({
        id: 'admin_01',
        _id: 'admin_01',
        name: 'Chitkara System Administrator',
        rollNumber: 'ADMIN001',
        email: 'admin@chitkara.edu.in',
        department: 'University Administration & Security (Rajpura)',
        phoneNumber: '01762507084',
        password: adminPasswordHash,
        role: 'admin',
        createdAt: new Date().toISOString()
      });
      writeLocalData(parsed);
    }

    if (!parsed.otps) parsed.otps = [];
    return parsed;
  } catch (err) {
    console.error('Error reading local data file, initializing fresh clean store:', err);
    const initial = getInitialData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
};

const writeLocalData = (data) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing to local data store:', err);
  }
};

// ==================== USER OPERATIONS ====================
const findUserByEmailOrRoll = async (identifier) => {
  const norm = identifier.trim().toLowerCase();
  const normUpper = identifier.trim().toUpperCase();

  if (getStatus()) {
    return await User.findOne({
      $or: [{ email: norm }, { rollNumber: normUpper }]
    });
  } else {
    const data = readLocalData();
    return data.users.find(
      u => (u.email && u.email.toLowerCase() === norm) || (u.rollNumber && u.rollNumber.toUpperCase() === normUpper)
    ) || null;
  }
};

const findUserById = async (id) => {
  if (getStatus()) {
    try {
      return await User.findById(id).select('-password');
    } catch {
      return null;
    }
  } else {
    const data = readLocalData();
    const user = data.users.find(u => u.id === id || u._id === id);
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  }
};

const createUser = async (userData) => {
  if (getStatus()) {
    const user = new User(userData);
    return await user.save();
  } else {
    const data = readLocalData();
    const newUser = {
      id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      _id: 'user_' + Date.now(),
      ...userData,
      createdAt: new Date().toISOString()
    };
    data.users.push(newUser);
    writeLocalData(data);
    return newUser;
  }
};

const getAllUsers = async () => {
  if (getStatus()) {
    return await User.find().select('-password').sort({ createdAt: -1 });
  } else {
    const data = readLocalData();
    return data.users.map(({ password, ...u }) => u);
  }
};

const deleteUser = async (userId) => {
  if (getStatus()) {
    return await User.findByIdAndDelete(userId);
  } else {
    const data = readLocalData();
    const index = data.users.findIndex(u => u.id === userId || u._id === userId);
    if (index !== -1) {
      const removed = data.users.splice(index, 1)[0];
      writeLocalData(data);
      return removed;
    }
    return null;
  }
};

// ==================== OTP OPERATIONS ====================
const saveOtp = async ({ email, otp, purpose = 'login' }) => {
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

  if (getStatus()) {
    // Upsert OTP record
    await OTP.deleteMany({ email: email.toLowerCase() });
    const newOtp = new OTP({
      email: email.toLowerCase(),
      otp,
      purpose,
      expiresAt
    });
    return await newOtp.save();
  } else {
    const data = readLocalData();
    if (!data.otps) data.otps = [];
    // Remove existing OTPs for this email
    data.otps = data.otps.filter(o => o.email.toLowerCase() !== email.toLowerCase());
    const otpRecord = {
      email: email.toLowerCase(),
      otp,
      purpose,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString()
    };
    data.otps.push(otpRecord);
    writeLocalData(data);
    return otpRecord;
  }
};

const verifyOtp = async ({ email, otp, purpose }) => {
  const normEmail = email.trim().toLowerCase();
  const now = new Date();

  if (getStatus()) {
    const query = { email: normEmail, otp: otp.trim() };
    if (purpose) query.purpose = purpose;
    const record = await OTP.findOne(query);
    if (!record) return { valid: false, message: 'Invalid OTP code entered.' };
    if (record.expiresAt < now) {
      await OTP.deleteOne({ _id: record._id });
      return { valid: false, message: 'OTP has expired. Please request a new code.' };
    }
    // Delete OTP once consumed
    await OTP.deleteOne({ _id: record._id });
    return { valid: true };
  } else {
    const data = readLocalData();
    if (!data.otps) return { valid: false, message: 'Invalid OTP entered.' };

    const index = data.otps.findIndex(
      o => o.email === normEmail && o.otp === otp.trim() && (!purpose || o.purpose === purpose)
    );

    if (index === -1) {
      return { valid: false, message: 'Invalid OTP code entered.' };
    }

    const record = data.otps[index];
    if (new Date(record.expiresAt) < now) {
      data.otps.splice(index, 1);
      writeLocalData(data);
      return { valid: false, message: 'OTP has expired. Please request a new code.' };
    }

    // Delete once consumed
    data.otps.splice(index, 1);
    writeLocalData(data);
    return { valid: true };
  }
};

// ==================== LOST ITEMS ====================
const createLostItem = async (itemData) => {
  if (getStatus()) {
    const item = new LostItem(itemData);
    return await item.save();
  } else {
    const data = readLocalData();
    const newItem = {
      id: 'lost_' + Date.now(),
      _id: 'lost_' + Date.now(),
      ...itemData,
      status: 'open',
      createdAt: new Date().toISOString()
    };
    data.lostItems.unshift(newItem);
    writeLocalData(data);
    return newItem;
  }
};

const getAllLostItems = async (filter = {}) => {
  if (getStatus()) {
    return await LostItem.find(filter).sort({ createdAt: -1 });
  } else {
    const data = readLocalData();
    let items = [...data.lostItems];
    if (filter.category) {
      items = items.filter(i => i.category === filter.category);
    }
    if (filter.status) {
      items = items.filter(i => i.status === filter.status);
    }
    return items;
  }
};

const getLostItemById = async (id) => {
  if (getStatus()) {
    return await LostItem.findById(id);
  } else {
    const data = readLocalData();
    return data.lostItems.find(i => i.id === id || i._id === id) || null;
  }
};

const deleteLostItem = async (id) => {
  if (getStatus()) {
    return await LostItem.findByIdAndDelete(id);
  } else {
    const data = readLocalData();
    const index = data.lostItems.findIndex(i => i.id === id || i._id === id);
    if (index !== -1) {
      const removed = data.lostItems.splice(index, 1)[0];
      writeLocalData(data);
      return removed;
    }
    return null;
  }
};

const updateLostItemStatus = async (id, status) => {
  if (getStatus()) {
    return await LostItem.findByIdAndUpdate(id, { status }, { new: true });
  } else {
    const data = readLocalData();
    const item = data.lostItems.find(i => i.id === id || i._id === id);
    if (item) {
      item.status = status;
      writeLocalData(data);
    }
    return item;
  }
};

// ==================== FOUND ITEMS ====================
const createFoundItem = async (itemData) => {
  if (getStatus()) {
    const item = new FoundItem(itemData);
    return await item.save();
  } else {
    const data = readLocalData();
    const newItem = {
      id: 'found_' + Date.now(),
      _id: 'found_' + Date.now(),
      ...itemData,
      status: 'available',
      createdAt: new Date().toISOString()
    };
    data.foundItems.unshift(newItem);
    writeLocalData(data);
    return newItem;
  }
};

const getAllFoundItems = async (filter = {}) => {
  if (getStatus()) {
    return await FoundItem.find(filter).sort({ createdAt: -1 });
  } else {
    const data = readLocalData();
    let items = [...data.foundItems];
    if (filter.category) {
      items = items.filter(i => i.category === filter.category);
    }
    if (filter.status) {
      items = items.filter(i => i.status === filter.status);
    }
    return items;
  }
};

const getFoundItemById = async (id) => {
  if (getStatus()) {
    return await FoundItem.findById(id);
  } else {
    const data = readLocalData();
    return data.foundItems.find(i => i.id === id || i._id === id) || null;
  }
};

const deleteFoundItem = async (id) => {
  if (getStatus()) {
    return await FoundItem.findByIdAndDelete(id);
  } else {
    const data = readLocalData();
    const index = data.foundItems.findIndex(i => i.id === id || i._id === id);
    if (index !== -1) {
      const removed = data.foundItems.splice(index, 1)[0];
      writeLocalData(data);
      return removed;
    }
    return null;
  }
};

const updateFoundItemStatus = async (id, status) => {
  if (getStatus()) {
    return await FoundItem.findByIdAndUpdate(id, { status }, { new: true });
  } else {
    const data = readLocalData();
    const item = data.foundItems.find(i => i.id === id || i._id === id);
    if (item) {
      item.status = status;
      writeLocalData(data);
    }
    return item;
  }
};

// ==================== SMART MATCHMAKING ALGORITHM ====================
const findMatchesForLostItem = async (lostItem) => {
  const foundItems = await getAllFoundItems({ status: 'available' });
  const matches = [];

  const lostCategory = (lostItem.category || '').toLowerCase().trim();
  const lostColor = (lostItem.color || '').toLowerCase().trim();
  const suspectedPlaces = (lostItem.suspectedLocations || []).map(loc => loc.toLowerCase().trim());
  const lostKeywords = (lostItem.title + ' ' + (lostItem.description || '')).toLowerCase().split(/\s+/).filter(w => w.length > 2);

  for (const found of foundItems) {
    const foundCategory = (found.category || '').toLowerCase().trim();
    if (foundCategory !== lostCategory) {
      continue;
    }

    let score = 50; // Base score for exact category match
    const matchReasons = ['Same Category: ' + found.category];

    const foundLoc = (found.foundLocation || '').toLowerCase().trim();
    let matchedLocation = null;

    for (const place of suspectedPlaces) {
      if (place && (foundLoc.includes(place) || place.includes(foundLoc))) {
        matchedLocation = place;
        break;
      }
      const placeTokens = place.split(/[\s,/]+/).filter(t => t.length > 3);
      if (placeTokens.some(t => foundLoc.includes(t))) {
        matchedLocation = place;
        break;
      }
    }

    if (matchedLocation) {
      score += 30;
      matchReasons.push('Location Matched: Found at ' + found.foundLocation);
    }

    const foundColor = (found.color || '').toLowerCase().trim();
    if (lostColor && foundColor && (foundColor.includes(lostColor) || lostColor.includes(foundColor))) {
      score += 10;
      matchReasons.push('Color Matched: ' + found.color);
    }

    const foundText = (found.title + ' ' + (found.brand || '') + ' ' + (found.description || '')).toLowerCase();
    const matchedWords = lostKeywords.filter(w => foundText.includes(w));
    if (matchedWords.length > 0) {
      score += 10;
      matchReasons.push('Keywords Matched (' + matchedWords.slice(0, 3).join(', ') + ')');
    }

    matches.push({
      foundItem: found,
      matchScore: Math.min(score, 100),
      matchReasons,
      isLocationMatch: !!matchedLocation,
      matchedLocation
    });
  }

  matches.sort((a, b) => b.matchScore - a.matchScore);
  return matches;
};

// ==================== CHAT & REAL-TIME MESSAGING ====================
const getOrCreateChatRoom = async ({ foundItemId, lostItemId, finderId, finderName, ownerId, ownerName, itemTitle, itemCategory }) => {
  const roomId = `room_${foundItemId}_${ownerId}`;

  if (getStatus()) {
    let chat = await Chat.findOne({ roomId });
    if (!chat) {
      chat = new Chat({
        roomId,
        foundItemId,
        lostItemId,
        itemTitle,
        itemCategory,
        finderId,
        finderName,
        ownerId,
        ownerName,
        messages: [
          {
            senderId: 'system',
            senderName: 'Chitkara Portal System',
            text: `Secure Lost & Found Chat established for "${itemTitle}". Use this chat to verify ownership details (e.g. identifying marks, serial numbers, wallpapers) and schedule a safe campus handover (e.g., at Edison reception or Square One).`,
            isVerificationProof: false,
            createdAt: new Date()
          }
        ]
      });
      await chat.save();
    }
    return chat;
  } else {
    const data = readLocalData();
    let chat = data.chats.find(c => c.roomId === roomId);
    if (!chat) {
      chat = {
        id: 'chat_' + Date.now(),
        roomId,
        foundItemId,
        lostItemId,
        itemTitle,
        itemCategory,
        finderId,
        finderName,
        ownerId,
        ownerName,
        isReturned: false,
        messages: [
          {
            senderId: 'system',
            senderName: 'Chitkara Portal System',
            text: `Secure Lost & Found Chat established for "${itemTitle}". Use this chat to verify ownership details (e.g. identifying marks, serial numbers, wallpapers) and schedule a safe campus handover (e.g., at Edison reception or Square One).`,
            isVerificationProof: false,
            createdAt: new Date().toISOString()
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      data.chats.push(chat);
      writeLocalData(data);
    }
    return chat;
  }
};

const getChatByRoomId = async (roomId) => {
  if (getStatus()) {
    return await Chat.findOne({ roomId });
  } else {
    const data = readLocalData();
    return data.chats.find(c => c.roomId === roomId) || null;
  }
};

const addMessageToChat = async (roomId, messageData) => {
  if (getStatus()) {
    const chat = await Chat.findOne({ roomId });
    if (!chat) return null;
    chat.messages.push(messageData);
    chat.updatedAt = new Date();
    await chat.save();
    return chat;
  } else {
    const data = readLocalData();
    const chat = data.chats.find(c => c.roomId === roomId);
    if (!chat) return null;
    chat.messages.push({
      ...messageData,
      createdAt: new Date().toISOString()
    });
    chat.updatedAt = new Date().toISOString();
    writeLocalData(data);
    return chat;
  }
};

const markItemHandedOver = async (roomId) => {
  if (getStatus()) {
    const chat = await Chat.findOne({ roomId });
    if (!chat) return null;
    chat.isReturned = true;
    await chat.save();

    if (chat.foundItemId) {
      await FoundItem.findByIdAndUpdate(chat.foundItemId, { status: 'returned' });
    }
    if (chat.lostItemId) {
      await LostItem.findByIdAndUpdate(chat.lostItemId, { status: 'resolved' });
    }
    return chat;
  } else {
    const data = readLocalData();
    const chat = data.chats.find(c => c.roomId === roomId);
    if (!chat) return null;
    chat.isReturned = true;

    const found = data.foundItems.find(f => f.id === chat.foundItemId || f._id === chat.foundItemId);
    if (found) found.status = 'returned';

    if (chat.lostItemId) {
      const lost = data.lostItems.find(l => l.id === chat.lostItemId || l._id === chat.lostItemId);
      if (lost) lost.status = 'resolved';
    }

    writeLocalData(data);
    return chat;
  }
};

const getUserChats = async (userId) => {
  if (getStatus()) {
    return await Chat.find({
      $or: [{ finderId: userId }, { ownerId: userId }]
    }).sort({ updatedAt: -1 });
  } else {
    const data = readLocalData();
    return data.chats.filter(c => c.finderId === userId || c.ownerId === userId)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }
};

const getAdminMetrics = async () => {
  const users = await getAllUsers();
  const lost = await getAllLostItems();
  const found = await getAllFoundItems();

  const studentCount = users.filter(u => u.role !== 'admin').length;
  const activeLost = lost.filter(i => i.status === 'open').length;
  const resolvedLost = lost.filter(i => i.status === 'resolved').length;
  const activeFound = found.filter(i => i.status === 'available').length;
  const resolvedFound = found.filter(i => i.status === 'returned').length;

  return {
    totalUsers: studentCount,
    totalLostReports: lost.length,
    activeLostReports: activeLost,
    resolvedLostReports: resolvedLost,
    totalFoundReports: found.length,
    activeFoundReports: activeFound,
    resolvedFoundReports: resolvedFound,
    totalReunited: resolvedLost + resolvedFound,
    recoveryRate: lost.length > 0 ? Math.round((resolvedLost / lost.length) * 100) : 0
  };
};

module.exports = {
  findUserByEmailOrRoll,
  findUserById,
  createUser,
  getAllUsers,
  deleteUser,
  saveOtp,
  verifyOtp,
  createLostItem,
  getAllLostItems,
  getLostItemById,
  deleteLostItem,
  updateLostItemStatus,
  createFoundItem,
  getAllFoundItems,
  getFoundItemById,
  deleteFoundItem,
  updateFoundItemStatus,
  findMatchesForLostItem,
  getOrCreateChatRoom,
  getChatByRoomId,
  addMessageToChat,
  markItemHandedOver,
  getUserChats,
  getAdminMetrics
};
