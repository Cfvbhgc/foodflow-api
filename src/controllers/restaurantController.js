const Restaurant = require('../models/Restaurant');

exports.getAll = async (req, res, next) => {
  try {
    const { cuisine, open } = req.query;
    const filter = {};
    if (cuisine) filter.cuisine = new RegExp(cuisine, 'i');
    if (open !== undefined) filter.isOpen = open === 'true';

    const restaurants = await Restaurant.find(filter)
      .populate('owner', 'name email')
      .sort('-createdAt');

    res.json(restaurants);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id)
      .populate('owner', 'name email');

    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    res.json(restaurant);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body, owner: req.user._id };
    const restaurant = await Restaurant.create(data);
    res.status(201).json(restaurant);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not your restaurant' });
    }

    Object.assign(restaurant, req.body);
    await restaurant.save();
    res.json(restaurant);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not your restaurant' });
    }

    await restaurant.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};
