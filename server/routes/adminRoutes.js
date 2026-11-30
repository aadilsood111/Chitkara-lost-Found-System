const express = require('express');
const router = express.Router();
const { adminMiddleware } = require('../middleware/auth');
const {
  getAllUsers,
  deleteUser,
  getAllLostItems,
  deleteLostItem,
  updateLostItemStatus,
  getAllFoundItems,
  deleteFoundItem,
  updateFoundItemStatus,
  getAdminMetrics
} = require('../data/dataService');

// All endpoints in this router require Admin privileges
router.use(adminMiddleware);

// GET /api/admin/metrics - Analytics & KPI Overview
router.get('/metrics', async (req, res) => {
  try {
    const metrics = await getAdminMetrics();
    return res.json({ success: true, metrics });
  } catch (error) {
    console.error('Error fetching admin metrics:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/users - Student Directory
router.get('/users', async (req, res) => {
  try {
    const users = await getAllUsers();
    return res.json({ success: true, count: users.length, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/admin/users/:id - Delete student profile
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (id === 'admin_01' || id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete primary Administrator account.' });
    }
    const deleted = await deleteUser(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, message: 'Student account removed from university directory.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/items - All Lost and Found Items
router.get('/items', async (req, res) => {
  try {
    const [lost, found] = await Promise.all([
      getAllLostItems(),
      getAllFoundItems()
    ]);
    return res.json({
      success: true,
      lostCount: lost.length,
      foundCount: found.length,
      lostItems: lost,
      foundItems: found
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/admin/items/lost/:id - Delete lost report
router.delete('/items/lost/:id', async (req, res) => {
  try {
    const deleted = await deleteLostItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Lost item report not found.' });
    }
    return res.json({ success: true, message: 'Lost item report removed by administrator.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/admin/items/found/:id - Delete found report
router.delete('/items/found/:id', async (req, res) => {
  try {
    const deleted = await deleteFoundItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Found item report not found.' });
    }
    return res.json({ success: true, message: 'Found item report removed by administrator.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/admin/items/lost/:id/status - Update lost item status
router.put('/items/lost/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await updateLostItemStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Lost item not found.' });
    }
    return res.json({ success: true, message: 'Status updated to: ' + status, item: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/admin/items/found/:id/status - Update found item status
router.put('/items/found/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await updateFoundItemStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Found item not found.' });
    }
    return res.json({ success: true, message: 'Status updated to: ' + status, item: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
