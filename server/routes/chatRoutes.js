const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  getOrCreateChatRoom,
  getChatByRoomId,
  addMessageToChat,
  markItemHandedOver,
  getUserChats,
  getFoundItemById,
  getLostItemById
} = require('../data/dataService');

// POST /api/chats/initiate - Start or open chat between finder and owner
router.post('/initiate', authMiddleware, async (req, res) => {
  try {
    const { foundItemId, lostItemId } = req.body;

    if (!foundItemId) {
      return res.status(400).json({ success: false, message: 'Found item ID is required to start a chat.' });
    }

    const foundItem = await getFoundItemById(foundItemId);
    if (!foundItem) {
      return res.status(404).json({ success: false, message: 'Found item record not found.' });
    }

    const currentUserId = req.user.id;
    const currentUserName = req.user.name;

    // Determine who is finder and who is owner
    const finderId = foundItem.finder._id ? foundItem.finder._id.toString() : (foundItem.finder || foundItem.finderId);
    const finderName = foundItem.finderName || 'Item Finder';

    // Current user is the owner/claimant
    const ownerId = currentUserId;
    const ownerName = currentUserName;

    const chatRoom = await getOrCreateChatRoom({
      foundItemId,
      lostItemId: lostItemId || null,
      finderId,
      finderName,
      ownerId,
      ownerName,
      itemTitle: foundItem.title,
      itemCategory: foundItem.category
    });

    return res.json({
      success: true,
      chat: chatRoom
    });
  } catch (error) {
    console.error('Error initiating chat:', error);
    return res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// GET /api/chats/my-chats - List all chats for current user
router.get('/my-chats', authMiddleware, async (req, res) => {
  try {
    const chats = await getUserChats(req.user.id);
    return res.json({ success: true, count: chats.length, chats });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/chats/:roomId - Get chat details & message history
router.get('/:roomId', authMiddleware, async (req, res) => {
  try {
    const chat = await getChatByRoomId(req.params.roomId);
    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat room not found.' });
    }
    return res.json({ success: true, chat });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/chats/:roomId/message - Send a message via REST (fallback / standard API)
router.post('/:roomId/message', authMiddleware, async (req, res) => {
  try {
    const { text, isVerificationProof } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Message text cannot be empty.' });
    }

    const messageData = {
      senderId: req.user.id,
      senderName: req.user.name,
      text: text.trim(),
      isVerificationProof: !!isVerificationProof,
      createdAt: new Date()
    };

    const updatedChat = await addMessageToChat(req.params.roomId, messageData);
    if (!updatedChat) {
      return res.status(404).json({ success: false, message: 'Chat room not found.' });
    }

    return res.json({
      success: true,
      message: 'Message delivered',
      chat: updatedChat
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/chats/:roomId/resolve - Mark item as handed over / returned
router.post('/:roomId/resolve', authMiddleware, async (req, res) => {
  try {
    const updatedChat = await markItemHandedOver(req.params.roomId);
    if (!updatedChat) {
      return res.status(404).json({ success: false, message: 'Chat room not found.' });
    }

    return res.json({
      success: true,
      message: 'Item has been marked as safely returned! Thank you for using Chitkara Lost & Found.',
      chat: updatedChat
    });
  } catch (error) {
    console.error('Error resolving chat item:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
