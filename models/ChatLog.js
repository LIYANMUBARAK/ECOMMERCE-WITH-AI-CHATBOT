// ============================================
// FILE 4: ChatLog.js (Model)
// Location: models/ChatLog.js
// ============================================

const mongoose = require('mongoose');

const chatLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true
    },
    response: {
        type: String,
        required: true
    },
    intent: {
        type: String,
        enum: ['product_search', 'order_tracking', 'policy_inquiry', 'greeting', 'unknown'],
        default: 'unknown'
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries
chatLogSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('ChatLog', chatLogSchema);
