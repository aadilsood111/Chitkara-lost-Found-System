const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  createLostItem,
  getAllLostItems,
  getLostItemById,
  createFoundItem,
  getAllFoundItems,
  getFoundItemById,
  findMatchesForLostItem
} = require('../data/dataService');

// ==================== LOST ITEMS ====================

// POST /api/items/lost - Report a lost item
router.post('/lost', authMiddleware, async (req, res) => {
  try {
    const {
      title,
      category,
      suspectedLocations,
      dateLost,
      approxTime,
      color,
      brand,
      description,
      uniqueIdentifyingMarks,
      imageUrl
    } = req.body;

    if (!title || !category || !description || !color) {
      return res.status(400).json({
        success: false,
        message: 'Please provide Title, Category, Color, and Description.'
      });
    }

    // Ensure suspectedLocations is an array with at least 1 place (up to 3)
    let locations = [];
    if (Array.isArray(suspectedLocations)) {
      locations = suspectedLocations.filter(loc => typeof loc === 'string' && loc.trim().length > 0);
    } else if (typeof suspectedLocations === 'string') {
      locations = [suspectedLocations.trim()];
    }

    if (locations.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least 1 suspected campus location where you might have lost this item (up to 3).'
      });
    }

    const newItem = await createLostItem({
      user: req.user.id,
      userName: req.user.name,
      userEmail: req.user.email,
      userPhone: req.user.phoneNumber || '',
      title,
      category,
      suspectedLocations: locations.slice(0, 3), // limit to 3 locations
      primaryLocation: locations[0],
      dateLost: dateLost || new Date(),
      approxTime: approxTime || '',
      color,
      brand: brand || '',
      description,
      uniqueIdentifyingMarks: uniqueIdentifyingMarks || '',
      imageUrl: imageUrl || ''
    });

    // Automatically check for instant matches right when submitted
    const matches = await findMatchesForLostItem(newItem);

    return res.status(201).json({
      success: true,
      message: 'Lost item query registered successfully on Chitkara campus network!',
      item: newItem,
      initialMatchesCount: matches.length,
      matches
    });
  } catch (error) {
    console.error('Error reporting lost item:', error);
    return res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// GET /api/items/lost - Get all lost items
router.get('/lost', async (req, res) => {
  try {
    const { category, status } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;

    const items = await getAllLostItems(filter);
    return res.json({ success: true, count: items.length, items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/items/lost/:id - Get single lost item
router.get('/lost/:id', async (req, res) => {
  try {
    const item = await getLostItemById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Lost item not found' });
    }
    return res.json({ success: true, item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/items/lost/:id/matches - Find all matching found items for this lost item
router.get('/lost/:id/matches', async (req, res) => {
  try {
    const lostItem = await getLostItemById(req.params.id);
    if (!lostItem) {
      return res.status(404).json({ success: false, message: 'Lost item report not found' });
    }

    const matches = await findMatchesForLostItem(lostItem);
    return res.json({
      success: true,
      lostItem,
      matchCount: matches.length,
      matches
    });
  } catch (error) {
    console.error('Error computing matches:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ==================== FOUND ITEMS ====================

// POST /api/items/found - Report a found item
router.post('/found', authMiddleware, async (req, res) => {
  try {
    const {
      title,
      category,
      foundLocation,
      dateFound,
      approxTime,
      color,
      brand,
      description,
      custodyStatus,
      imageUrl
    } = req.body;

    if (!title || !category || !foundLocation || !description || !color) {
      return res.status(400).json({
        success: false,
        message: 'Please provide Title, Category, Found Location, Color, and Description.'
      });
    }

    const newItem = await createFoundItem({
      finder: req.user.id,
      finderName: req.user.name,
      finderEmail: req.user.email,
      finderPhone: req.user.phoneNumber || '',
      title,
      category,
      foundLocation,
      dateFound: dateFound || new Date(),
      approxTime: approxTime || '',
      color,
      brand: brand || '',
      description,
      custodyStatus: custodyStatus || 'With Finder',
      imageUrl: imageUrl || ''
    });

    return res.status(201).json({
      success: true,
      message: 'Found item registered successfully! Thank you for helping the campus community.',
      item: newItem
    });
  } catch (error) {
    console.error('Error reporting found item:', error);
    return res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// GET /api/items/found - Get all found items
router.get('/found', async (req, res) => {
  try {
    const { category, status } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;

    const items = await getAllFoundItems(filter);
    return res.json({ success: true, count: items.length, items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/items/found/:id - Get single found item
router.get('/found/:id', async (req, res) => {
  try {
    const item = await getFoundItemById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Found item not found' });
    }
    return res.json({ success: true, item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/items/stats - Dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const lost = await getAllLostItems();
    const found = await getAllFoundItems();
    const resolvedLost = lost.filter(i => i.status === 'resolved').length;
    const resolvedFound = found.filter(i => i.status === 'returned').length;

    return res.json({
      success: true,
      stats: {
        totalLost: lost.length,
        activeLost: lost.filter(i => i.status === 'open').length,
        totalFound: found.length,
        activeFound: found.filter(i => i.status === 'available').length,
        totalReunited: resolvedLost + resolvedFound
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
