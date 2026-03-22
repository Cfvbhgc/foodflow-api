const Order = require('../models/Order');
const { ORDER_STATUSES } = require('../models/Order');
const MenuItem = require('../models/MenuItem');

exports.create = async (req, res, next) => {
  try {
    const { restaurant, items, deliveryAddress } = req.body;

    const menuItemIds = items.map(i => i.menuItem);
    const menuItems = await MenuItem.find({ _id: { $in: menuItemIds }, restaurant });

    if (menuItems.length !== items.length) {
      return res.status(400).json({ error: 'One or more menu items not found or belong to different restaurant' });
    }

    const menuMap = {};
    menuItems.forEach(m => { menuMap[m._id.toString()] = m; });

    let total = 0;
    const orderItems = items.map(i => {
      const mi = menuMap[i.menuItem];
      const lineTotal = mi.price * i.quantity;
      total += lineTotal;
      return {
        menuItem: mi._id,
        name: mi.name,
        price: mi.price,
        quantity: i.quantity
      };
    });

    total = Math.round(total * 100) / 100;

    const order = await Order.create({
      user: req.user._id,
      restaurant,
      items: orderItems,
      total,
      deliveryAddress
    });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'name address')
      .populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' &&
      req.user.role !== 'owner'
    ) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
};

exports.getMy = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('restaurant', 'name')
      .sort('-createdAt');

    res.json(orders);
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const { status } = req.body;
    const currentIdx = ORDER_STATUSES.indexOf(order.status);
    const newIdx = ORDER_STATUSES.indexOf(status);

    if (newIdx === -1) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // allow cancellation from pending/confirmed only
    if (status === 'cancelled') {
      if (currentIdx > 1) {
        return res.status(400).json({ error: 'Cannot cancel at this stage' });
      }
      order.status = 'cancelled';
      await order.save();
      return res.json(order);
    }

    if (newIdx !== currentIdx + 1) {
      return res.status(400).json({
        error: `Invalid transition from ${order.status} to ${status}`
      });
    }

    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    next(err);
  }
};
