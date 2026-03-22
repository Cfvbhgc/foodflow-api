const { v4: uuidv4 } = require('uuid');

const payments = new Map();

const createCharge = async ({ amount, currency = 'usd', token, metadata = {} }) => {
  if (!token || !token.startsWith('tok_')) {
    throw Object.assign(new Error('Invalid payment token'), { statusCode: 400 });
  }

  // simulate declined card
  if (token === 'tok_declined') {
    throw Object.assign(new Error('Card was declined'), { statusCode: 402 });
  }

  const charge = {
    id: 'ch_' + uuidv4().replace(/-/g, '').slice(0, 24),
    amount,
    currency,
    status: 'succeeded',
    token,
    metadata,
    created: Date.now()
  };

  payments.set(charge.id, charge);
  if (metadata.orderId) {
    payments.set(`order_${metadata.orderId}`, charge);
  }

  return charge;
};

const getCharge = async (chargeId) => {
  return payments.get(chargeId) || null;
};

const getChargeByOrder = async (orderId) => {
  return payments.get(`order_${orderId}`) || null;
};

module.exports = { createCharge, getCharge, getChargeByOrder };
