const { placeOrder, getUserOrder , updateOrderStatus,cancelOrder,getAllOrders ,getSingleOrderForAdmin,createOrder,ProcessOrderStock} = require('../controllers/order-controller.js');
const { authenticate } = require('../middlewares/auth-middleware.js');
const { authorize } = require('../middlewares/role-middleware.js');
const express = require('express');
const router = express.Router();

router.post('/addorder' , authenticate , authorize('user') , createOrder)

router.post('/placeorder' , authenticate , authorize('user') , ProcessOrderStock)

router.get('/:id',authenticate,authorize('user'), getUserOrder);

router.get('/admin/orders' , authenticate , authorize('admin') , getAllOrders) 

router.put('/:id' , authenticate , authorize('admin'),updateOrderStatus);

router.put('/cancel/:id' , authenticate , authorize('user'), cancelOrder); 

router.get('/admin/singelOrder/:id' , authenticate , authorize('admin') , getSingleOrderForAdmin) 

module.exports = router;

