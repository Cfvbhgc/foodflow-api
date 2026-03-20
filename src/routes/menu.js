const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/menuController');

router.get('/:restaurantId/menu', ctrl.getMenu);

router.post('/:restaurantId/menu', protect, authorize('owner', 'admin'), [
  body('name').trim().notEmpty(),
  body('price').isFloat({ min: 0 })
], validate, ctrl.addItem);

router.put('/:id', protect, authorize('owner', 'admin'), ctrl.updateItem);
router.delete('/:id', protect, authorize('owner', 'admin'), ctrl.deleteItem);

module.exports = router;
