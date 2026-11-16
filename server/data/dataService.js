const fs = require('fs');
const path = require('path');
const { getStatus } = require('../config/db');
const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Chat = require('../models/Chat');

const DATA_FILE = path.join(__dirname, 'store.json');

// Initialize initial seed data if file doesn't exist
const getInitialData = () => {
  return {
    users: [
      {
        id: 'user_aadil_01',
        name: 'Aadil Sood',
        rollNumber: '2410991201',
        email: 'aadil.sood@chitkara.edu.in',
        department: 'CUIET - Computer Science & Engineering',
        phoneNumber: '9876543210',
        password: '$2a$10$wT0lQn2XbL5mYI8vVv1A6e6J2ZJ/R.9u5.7t5a5u7v4m0s0q0w0w0', // password: password123
        role: 'student',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_rohit_02',
        name: 'Rohit Sharma',
        rollNumber: '2410991202',
        email: 'rohit.cuiet@chitkara.edu.in',
        department: 'CUIET - AI & Machine Learning',
        phoneNumber: '9812345678',
        password: '$2a$10$wT0lQn2XbL5mYI8vVv1A6e6J2ZJ/R.9u5.7t5a5u7v4m0s0q0w0w0',
        role: 'student',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_simran_03',
        name: 'Simran Kaur',
        rollNumber: '2410991203',
        email: 'simran.k@chitkara.edu.in',
        department: 'CUIET - Software Engineering',
        phoneNumber: '9898989898',
        password: '$2a$10$wT0lQn2XbL5mYI8vVv1A6e6J2ZJ/R.9u5.7t5a5u7v4m0s0q0w0w0',
        role: 'student',
        createdAt: new Date().toISOString()
      }
    ],
    lostItems: [
      {
        id: 'lost_01',
        user: 'user_aadil_01',
        userName: 'Aadil Sood',
        userEmail: 'aadil.sood@chitkara.edu.in',
        userPhone: '9876543210',
        title: 'Apple AirPods Pro (White case with blue silicone cover)',
        category: 'Electronics & Gadgets',
        suspectedLocations: [
          'Square One Cafeteria / Food Court',
          'Edison Block (2nd Floor Lab 204)',
          'Central Library (Curie Block)'
        ],
        primaryLocation: 'Square One Cafeteria',
        dateLost: new Date(Date.now() - 3600000 * 4).toISOString(),
        approxTime: '11:30 AM',
        color: 'White',
        brand: 'Apple',
        description: 'Lost my white AirPods Pro. Case has a small cartoon astronaut sticker on the back and a blue carabiner attached.',
        uniqueIdentifyingMarks: 'Astronaut sticker on back, serial ends with 498',
        imageUrl: '',
        status: 'open',
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'lost_02',
        user: 'user_simran_03',
        userName: 'Simran Kaur',
        userEmail: 'simran.k@chitkara.edu.in',
        userPhone: '9898989898',
        title: 'Chitkara Student ID Card & Metro Pass in Red Lanyard',
        category: 'ID Card & Documents',
        suspectedLocations: [
          'Edison Block (Ground Floor Audi)',
          'Bus Bay / Parking Area',
          'Galileo Block'
        ],
        primaryLocation: 'Edison Block',
        dateLost: new Date(Date.now() - 3600000 * 24).toISOString(),
        approxTime: '09:15 AM',
        color: 'Red & White',
        brand: 'Chitkara University',
        description: 'Official Chitkara University RFID ID Card with name Simran Kaur (Roll 2410991203) along with hostel mess card.',
        uniqueIdentifyingMarks: 'Roll number 2410991203 embossed',
        imageUrl: '',
        status: 'open',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
      }
    ],
    foundItems: [
      {
        id: 'found_01',
        finder: 'user_rohit_02',
        finderName: 'Rohit Sharma',
        finderEmail: 'rohit.cuiet@chitkara.edu.in',
        finderPhone: '9812345678',
        title: 'White Apple AirPods with Silicone Sleeve',
        category: 'Electronics & Gadgets',
        foundLocation: 'Square One Cafeteria / Food Court',
        dateFound: new Date(Date.now() - 3600000 * 2).toISOString(),
        approxTime: '01:00 PM',
        color: 'White',
        brand: 'Apple',
        description: 'Found on table 12 near Subway in Square One. Kept safely with me.',
        custodyStatus: 'With Finder',
        imageUrl: '',
        status: 'available',
        claimedBy: null,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 'found_02',
        finder: 'user_rohit_02',
        finderName: 'Rohit Sharma',
        finderEmail: 'rohit.cuiet@chitkara.edu.in',
        finderPhone: '9812345678',
        title: 'Chitkara University Student RFID ID Card (Simran Kaur)',
        category: 'ID Card & Documents',
        foundLocation: 'Edison Block (Ground Floor Audi)',
        dateFound: new Date(Date.now() - 3600000 * 18).toISOString(),
        approxTime: '02:30 PM',
        color: 'Red & White',
        brand: 'Chitkara University',
        description: 'Found on the first row of Edison Auditorium after backend lecture. Submitted at Edison Block reception desk.',
        custodyStatus: 'Submitted at Department Reception',
        imageUrl: '',
        status: 'available',
        claimedBy: null,
        createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
      },
      {
        id: 'found_03',
        finder: 'user_aadil_01',
        finderName: 'Aadil Sood',
        finderEmail: 'aadil.sood@chitkara.edu.in',
        finderPhone: '9876543210',
        title: 'Casio Scientific Calculator FX-991EX',
        category: 'Electronics & Gadgets',
        foundLocation: 'Galileo Block (Room 302)',
        dateFound: new Date(Date.now() - 3600000 * 10).toISOString(),
        approxTime: '04:15 PM',
        color: 'Black',
        brand: 'Casio',
        description: 'Found under desk row 3 in Galileo 302. Has name initials "R.V." scratched on the back.',
        custodyStatus: 'With Finder',
        imageUrl: '',
        status: 'available',
        claimedBy: null,
        createdAt: new Date(Date.now() - 3600000 * 10).toISOString()
      }
    ],
    chats: []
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
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading local data file, initializing fresh store:', err);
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
      u => u.email.toLowerCase() === norm || u.rollNumber.toUpperCase() === normUpper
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

// ==================== SMART MATCHMAKING ALGORITHM ====================
/**
 * Matches a lost item against available found items.
 * Criteria:
 * 1. Category exact match (Base 50%)
 * 2. Suspected Locations (3 places user entered) vs Found Location (+30% match if any matches)
 * 3. Color matching (+10%)
 * 4. Text keyword similarity (+10%)
 */
const findMatchesForLostItem = async (lostItem) => {
  const foundItems = await getAllFoundItems({ status: 'available' });
  const matches = [];

  const lostCategory = (lostItem.category || '').toLowerCase().trim();
  const lostColor = (lostItem.color || '').toLowerCase().trim();
  const suspectedPlaces = (lostItem.suspectedLocations || []).map(loc => loc.toLowerCase().trim());
  const lostKeywords = (lostItem.title + ' ' + (lostItem.description || '')).toLowerCase().split(/\s+/).filter(w => w.length > 2);

  for (const found of foundItems) {
    const foundCategory = (found.category || '').toLowerCase().trim();
    // Only items of the same category are matched as per university workflow requirement
    if (foundCategory !== lostCategory) {
      continue;
    }

    let score = 50; // Base score for exact category match
    const matchReasons = ['Same Category: ' + found.category];

    // Check location match against the 3 suspected places
    const foundLoc = (found.foundLocation || '').toLowerCase().trim();
    let matchedLocation = null;

    for (const place of suspectedPlaces) {
      if (place && (foundLoc.includes(place) || place.includes(foundLoc))) {
        matchedLocation = place;
        break;
      }
      // Check partial words (e.g. "Edison", "Square One", "Library", "Cafeteria")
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

    // Check Color match
    const foundColor = (found.color || '').toLowerCase().trim();
    if (lostColor && foundColor && (foundColor.includes(lostColor) || lostColor.includes(foundColor))) {
      score += 10;
      matchReasons.push('Color Matched: ' + found.color);
    }

    // Check Keyword / Brand match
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

  // Sort by highest match score first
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

module.exports = {
  findUserByEmailOrRoll,
  findUserById,
  createUser,
  createLostItem,
  getAllLostItems,
  getLostItemById,
  createFoundItem,
  getAllFoundItems,
  getFoundItemById,
  findMatchesForLostItem,
  getOrCreateChatRoom,
  getChatByRoomId,
  addMessageToChat,
  markItemHandedOver,
  getUserChats
};
