
// Simple rule-based NLP engine for intent classification
class NLPEngine {
    constructor() {
        this.intents = {
            product_search: [
                'show', 'find', 'search', 'looking for', 'want to buy',
                'laptop', 'phone', 'product', 'item', 'electronics'
            ],
            order_tracking: [
                'order', 'track', 'delivery', 'shipped', 'where is my',
                'order status', 'tracking number'
            ],
            policy_inquiry: [
                'policy', 'return', 'refund', 'shipping', 'warranty',
                'payment', 'delivery time', 'exchange'
            ],
            greeting: [
                'hello', 'hi', 'hey', 'good morning', 'good evening', 'help'
            ]
        };
    }

    // Classify user intent based on keywords
    async classifyIntent(message) {
        const lowerMessage = message.toLowerCase();
        
        for (const [intent, keywords] of Object.entries(this.intents)) {
            for (const keyword of keywords) {
                if (lowerMessage.includes(keyword)) {
                    return intent;
                }
            }
        }
        
        return 'unknown';
    }

    // Extract entities from message
    async extractEntities(message) {
        const entities = {};
        const lowerMessage = message.toLowerCase();
        
        // Extract category
        const categories = ['laptop', 'phone', 'electronics', 'clothing', 'books'];
        for (const cat of categories) {
            if (lowerMessage.includes(cat)) {
                entities.category = cat;
                break;
            }
        }
        
        // Extract price range
        const priceMatch = lowerMessage.match(/under (\d+)|below (\d+)|less than (\d+)/);
        if (priceMatch) {
            const price = parseInt(priceMatch[1] || priceMatch[2] || priceMatch[3]);
            entities.priceRange = { min: 0, max: price };
        }
        
        // Extract keywords
        const words = lowerMessage.split(' ');
        entities.keyword = words.filter(w => w.length > 3).join(' ');
        
        // Extract policy type
        const policies = ['return', 'shipping', 'payment', 'warranty'];
        for (const policy of policies) {
            if (lowerMessage.includes(policy)) {
                entities.policyType = policy;
                break;
            }
        }
        
        return entities;
    }
}

module.exports = new NLPEngine();
