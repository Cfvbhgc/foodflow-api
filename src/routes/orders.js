const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/orderController');

router.use(protect);

router.post('/', [
  body('restaurant').notEmpty(),
  body('items').isArray({ min: 1 }),
  body('items.*.menuItem').notEmpty(),
  body('items.*.quantity').isInt({ min: 1 }),
  body('deliveryAddress').trim().notEmpty()
], validate, ctrl.create);

router.get('/my', ctrl.getMy);
router.get('/:id', ctrl.getOne);
router.patch('/:id/status', authorize('owner', 'admin'), [
  body('status').notEmpty()
], validate, ctrl.updateStatus);

module.exports = router;
