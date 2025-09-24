const Stripe = require('stripe');
const { ApiError } = require('./apiError.js');
const { userService } = require('../services/index.js');

// Initialize Stripe with secret and publishable keys
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const stripePublish = new Stripe(process.env.STRIPE_PUBLISHABLE_KEY);

/**
 * Create a new Stripe customer
 * @param {string} email - Customer email
 * @param {string} [name] - Customer name (optional)
 * @returns {Promise<string>} - Customer ID
 */
const createCustomer = async (email, name) => {
  try {
    const customer = await stripe.customers.create({
      email,
      name: name || email, // Use email as fallback for name
    });
    return customer.id;
  } catch (error) {
    console.error('Error creating Stripe customer:', error);
    throw new ApiError('Failed to create customer', error.statusCode || 500);
  }
};

// Export modules
module.exports = {
  stripe,
  stripePublish,
  createCustomer,
};
