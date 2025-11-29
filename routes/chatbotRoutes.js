    // ============================================
// FILE 1: chatbotRoutes.js
// Location: routes/chatbotRoutes.js
// ============================================

const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');
const { isAuthenticated } = require('../middleware/auth');

// Chatbot webhook endpoint
router.post('/webhook', chatbotController.handleWebhook);

// Get chat history for user
router.get('/history', isAuthenticated, chatbotController.getChatHistory);

// Save chat message
router.post('/save', isAuthenticated, chatbotController.saveChatMessage);

// Get product recommendations from chatbot
router.post('/recommend', chatbotController.getRecommendations);

module.exports = router;