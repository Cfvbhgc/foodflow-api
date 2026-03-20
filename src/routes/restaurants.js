const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/restaurantController');

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);

router.post('/', protect, authorize('owner', 'admin'), [
  body('name').trim().notEmpty(),
  body('cuisine').trim().notEmpty(),
  body('address').trim().notEmpty()
], validate, ctrl.create);

router.put('/:id', protect, authorize('owner', 'admin'), ctrl.update);
router.delete('/:id', protect, authorize('owner', 'admin'), ctrl.remove);

module.exports = router;
