const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');

exports.getMenu = async (req, res, next) => {
  try {
    const items = await MenuItem.find({ restaurant: req.params.restaurantId })
      .sort('category name');
    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.addItem = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.restaurantId);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not your restaurant' });
    }

    const item = await MenuItem.create({
      ...req.body,
      restaurant: restaurant._id
    });

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

exports.updateItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate('restaurant');
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    if (item.restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    Object.assign(item, req.body);
    await item.save();
    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.deleteItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate('restaurant');
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    if (item.restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await item.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};
