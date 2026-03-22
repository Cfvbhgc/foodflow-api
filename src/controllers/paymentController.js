const Order = require('../models/Order');
const stripe = require('../utils/stripeMock');

exports.charge = async (req, res, next) => {
  try {
    const { orderId, token } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not your order' });
    }

    if (order.paidAt) {
      return res.status(400).json({ error: 'Order already paid' });
    }

    const charge = await stripe.createCharge({
      amount: Math.round(order.total * 100),
      currency: 'usd',
      token,
      metadata: { orderId: order._id.toString() }
    });

    order.paymentId = charge.id;
    order.paidAt = new Date();
    if (order.status === 'pending') {
      order.status = 'confirmed';
    }
    await order.save();

    res.json({ charge, order });
  } catch (err) {
    next(err);
  }
};

exports.getPayment = async (req, res, next) => {
  try {
    const charge = await stripe.getChargeByOrder(req.params.orderId);
    if (!charge) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json(charge);
  } catch (err) {
    next(err);
  }
};
