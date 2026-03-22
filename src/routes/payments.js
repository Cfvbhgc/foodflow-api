const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/paymentController');

router.use(protect);

router.post('/charge', [
  body('orderId').notEmpty(),
  body('token').notEmpty()
], validate, ctrl.charge);

router.get('/:orderId', ctrl.getPayment);

module.exports = router;
