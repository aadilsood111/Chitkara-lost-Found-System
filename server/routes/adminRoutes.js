const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');
const {
  getAdminStats,
  getAllLostItems,
  updateLostItemStatus,
  deleteLostItem,
  getAllFoundItems,
  updateFoundItemAdmin,
  deleteFoundItem,
  getAllUsers,
  updateUserRole,
  deleteUser
} = require('../data/dataService');

const ALLOWED_LOST_STATUSES = ['open', 'matched', 'resolved', 'closed'];
const ALLOWED_FOUND_STATUSES = ['available', 'claimed', 'returned'];
const ALLOWED_CUSTODY_STATUSES = [
  'With Finder',
  'Submitted at Department Reception',
  'Submitted at Main Gate Security',
  'Submitted at Library Helpdesk'
];
const ALLOWED_ROLES = ['student', 'faculty', 'staff', 'admin'];

// Protect all admin routes
router.use(authMiddleware, adminMiddleware);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await getAdminStats();
    return res.json({ success: true, stats });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/lost-items
router.get('/lost-items', async (req, res) => {
  try {
    const items = await getAllLostItems();
    return res.json({ success: true, items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/admin/lost-items/:id
router.patch('/lost-items/:id', async (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_LOST_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid lost item status.' });
    }
    const updated = await updateLostItemStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Lost item not found.' });
    }
    return res.json({ success: true, item: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/admin/lost-items/:id
router.delete('/lost-items/:id', async (req, res) => {
  try {
    const deleted = await deleteLostItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Lost item not found.' });
    }
    return res.json({ success: true, message: 'Lost item deleted.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/found-items
router.get('/found-items', async (req, res) => {
  try {
    const items = await getAllFoundItems();
    return res.json({ success: true, items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/admin/found-items/:id
router.patch('/found-items/:id', async (req, res) => {
  try {
    const { status, custodyStatus } = req.body;
    const updates = {};

    if (status !== undefined) {
      if (!ALLOWED_FOUND_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid found item status.' });
      }
      updates.status = status;
    }

    if (custodyStatus !== undefined) {
      if (!ALLOWED_CUSTODY_STATUSES.includes(custodyStatus)) {
        return res.status(400).json({ success: false, message: 'Invalid custody status.' });
      }
      updates.custodyStatus = custodyStatus;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid update fields provided.' });
    }

    const updated = await updateFoundItemAdmin(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Found item not found.' });
    }
    return res.json({ success: true, item: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/admin/found-items/:id
router.delete('/found-items/:id', async (req, res) => {
  try {
    const deleted = await deleteFoundItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Found item not found.' });
    }
    return res.json({ success: true, message: 'Found item deleted.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await getAllUsers();
    return res.json({ success: true, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid user role.' });
    }
    if (String(req.params.id) === String(req.user.id) && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'You cannot demote your own admin account.' });
    }
    const updated = await updateUserRole(req.params.id, role);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, user: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }
    const deleted = await deleteUser(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, message: 'User removed.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
