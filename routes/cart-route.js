const { getCart, addToCart, updateQuantity, removeProduct, updatedPrice} = require('../controllers/cart-controller.js');
const { authenticate } = require('../middlewares/auth-middleware.js');
const { authorize } = require('../middlewares/role-middleware.js');
const express = require('express');
const router = express.Router();


router.get('/', authenticate, authorize('user'), getCart);

router.post('/', authenticate, authorize('user'), addToCart);

router.put('/:route' , authenticate, authorize('user'), updateQuantity);

router.patch('/remove/:route' , authenticate, authorize('user'), removeProduct)

router.patch('/newprice' , authenticate , authorize('user') ,updatedPrice );

module.exports = router