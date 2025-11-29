
const ChatLog = require('../models/ChatLog');
const Product = require('../models/Product');
const Order = require('../models/Order');
const nlpEngine = require('../services/nlpEngine');

// Handle chatbot webhook requests
exports.handleWebhook = async (req, res) => {
    try {
        const { message, userId } = req.body;
        
        // Process message through NLP engine
        const intent = await nlpEngine.classifyIntent(message);
        const entities = await nlpEngine.extractEntities(message);
        
        let response;
        
        switch(intent) {
            case 'product_search':
                response = await handleProductSearch(entities);
                break;
            case 'order_tracking':
                response = await handleOrderTracking(userId, entities);
                break;
            case 'policy_inquiry':
                response = await handlePolicyInquiry(entities);
                break;
            case 'greeting':
                response = "Hello! How can I assist you today?";
                break;
            default:
                response = "I'm here to help! You can ask me about products, orders, or our policies.";
        }
        
        // Save chat log
        await ChatLog.create({
            userId,
            message,
            response,
            intent,
            timestamp: new Date()
        });
        
        res.json({ 
            success: true, 
            response,
            intent 
        });
        
    } catch (error) {
        console.error('Chatbot error:', error);
        res.status(500).json({ 
            success: false, 
            response: "Sorry, I encountered an error. Please try again." 
        });
    }
};



// Handle product search queries
async function handleProductSearch(entities) {
    try {
        const { category, priceRange, keyword } = entities;
        
        let query = {};
        if (category) query.category = category;
        if (keyword) query.$text = { $search: keyword };
        if (priceRange) {
            query.price = { 
                $gte: priceRange.min, 
                $lte: priceRange.max 
            };
        }
        
        const products = await Product.find(query).limit(5);
        
        if (products.length === 0) {
            return "Sorry, I couldn't find any products matching your criteria.";
        }
        
        let response = `I found ${products.length} products for you:\n\n`;
        products.forEach((product, index) => {
            response += `${index + 1}. ${product.name} - AED ${product.price}\n`;
        });
        
        return response;
        
    } catch (error) {
        console.error('Product search error:', error);
        return "Sorry, I couldn't search for products right now.";
    }
}

// Handle order tracking queries
async function handleOrderTracking(userId, entities) {
    try {
        const { orderId } = entities;
        
        let query = { userId };
        if (orderId) query._id = orderId;
        
        const orders = await Order.find(query)
            .sort({ orderDate: -1 })
            .limit(1);
        
        if (orders.length === 0) {
            return "You don't have any orders yet.";
        }
        
        const order = orders[0];
        return `Your order #${order._id} is currently ${order.orderStatus}. ` +
               `Expected delivery: ${order.deliveryDate || 'TBD'}`;
        
    } catch (error) {
        console.error('Order tracking error:', error);
        return "Sorry, I couldn't retrieve your order information.";
    }
}

// Handle policy inquiries
async function handlePolicyInquiry(entities) {
    const policies = {
        return: "We offer a 30-day return policy for all products. Items must be unused and in original packaging.",
        shipping: "We offer free shipping on orders over AED 200. Standard delivery takes 3-5 business days.",
        payment: "We accept credit cards, debit cards, and cash on delivery.",
        warranty: "All products come with a manufacturer's warranty. Duration varies by product."
    };
    
    const policyType = entities.policyType || 'general';
    
    if (policies[policyType]) {
        return policies[policyType];
    }
    
    return "Our policies include: Returns, Shipping, Payment, and Warranty. What would you like to know about?";
}

// Get chat history for authenticated user
exports.getChatHistory = async (req, res) => {
    try {
        const userId = req.user._id;
        const history = await ChatLog.find({ userId })
            .sort({ timestamp: -1 })
            .limit(50);
        
        res.json({ success: true, history });
        
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ success: false, message: 'Error fetching history' });
    }
};

// Save chat message
exports.saveChatMessage = async (req, res) => {
    try {
        const { message, response, intent } = req.body;
        const userId = req.user._id;
        
        const chatLog = await ChatLog.create({
            userId,
            message,
            response,
            intent,
            timestamp: new Date()
        });
        
        res.json({ success: true, chatLog });
        
    } catch (error) {
        console.error('Save message error:', error);
        res.status(500).json({ success: false, message: 'Error saving message' });
    }
};

// Get AI product recommendations
exports.getRecommendations = async (req, res) => {
    try {
        const { userPreferences, category } = req.body;
        
        // Simple recommendation logic based on category and price
        let query = {};
        if (category) query.category = category;
        
        const products = await Product.find(query)
            .sort({ popularity: -1 })
            .limit(10);
        
        res.json({ 
            success: true, 
            recommendations: products 
        });
        
    } catch (error) {
        console.error('Recommendations error:', error);
        res.status(500).json({ success: false, message: 'Error getting recommendations' });
    }
};
