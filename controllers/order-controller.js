const Order = require('../models/order-model.js');
const Cart = require('../models/cart-model.js');
const { clearCart } = require('../controllers/cart-controller.js')
const Product = require('../models/product-model.js');
const catchAsync = require('../utils/catch-async-utils.js');
const { StatusCodes } = require('http-status-codes');
const { default: mongoose } = require('mongoose');
const User = require('../models/user-model.js')


exports.placeOrder = catchAsync(async (req, res) => {
    const { shippingAddress } = req.body;
    const userId = req.user._id;

    const existingOrder = await Order.findOne({ user: userId, status: 'pending' });
    if (existingOrder) {
        return res.status(StatusCodes.BAD_REQUEST).json({
            msg: 'You already have a pending order. Please complete it before placing a new one.'
        });
    }

    let cart = await Cart.findOne({ user: userId}).populate('items.product');
    if (!cart || cart.items.length === 0) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Cart is empty', data: cart });
    }
    let user = await User.findById(userId);
    user.shippingAddress = shippingAddress;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const totalPrice = cart.items.reduce((sum, item) => {
            return sum + (item.product.price * item.quantity);
        }, 0);

        const order = new Order({
            user: userId,
            items: cart.items.map(item => ({
                product: item.product._id,
                quantity: item.quantity,
                price: item.product.price
            })),
            totalPrice,
            shippingAddress,
            status: 'pending'
        });

        await order.save({ session });

        for (const item of cart.items) {
            const updatedProduct = await Product.findOneAndUpdate(
                { _id: item.product._id, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
                { new: true, session }
            );
            if (!updatedProduct) {
                throw new Error(`Not enough stock for the product ${item.product.name}`);
            }
        }

        cart.items = [];
        await cart.save({ session });

        await session.commitTransaction();
        session.endSession();

        await order.populate({
            path: 'user',
            select: '-password'
        });

        return res.status(StatusCodes.CREATED).json({ msg: 'Order placed successfully', data: order });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
});

//for admin
exports.getAllOrders = catchAsync(async (req, res) => {
    const orders = await Order.find()
        .populate([
            { path: 'user', select: '-password' }, 
            { path: 'items.product', select: 'name price stock' }
        ])
        .sort({ createdAt: -1 });

    if (!orders || orders.length === 0) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: "No orders found" });
    }

    res.status(StatusCodes.OK).json({
        count: orders.length,
        data: orders
    });
})


exports.getSingleOrderForAdmin = catchAsync(async (req, res) => {
    const orderId = req.params.id;

    const order = await Order.findById(orderId)
        .populate([
            { path: 'user', select: '-password' }, // user details, no password
            { path: 'items.product', select: 'name price stock description' } // product details
        ]);

    if (!order) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: "Order not found" });
    }

    res.status(StatusCodes.OK).json({
        data: order
    });
});


exports.getUserOrder = catchAsync(async (req, res) => {
    const userId = req.user._id;
    const orderId = req.params.id;

    const order = await Order.findOne({ _id: orderId, user: userId })
        .populate({ path: 'items.product', select: '-stock' });

    if (!order) {
        return res.status(404).json({ msg: 'Order not found' });
    }
    await order.populate({ path: 'user', select: '-password' });

    res.status(200).json({ data: order });
})



exports.updateOrderStatus = catchAsync(async (req, res) => {
    const orderId = req.params.id;
    const { orderStatus } = req.body;
    const order = await Order.findByIdAndUpdate(orderId, { status: orderStatus }, { new: true }).populate({ path: 'items.product' }).populate({ path: 'user', select: '-password' });
    const cart = await Cart.findOne({ user: order.user._id })
    if (!cart) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart not found' })
    }
    if (orderStatus === 'ready-for-shipping') {
        cart.status = 'active';
        await cart.save();
    }
    if (!order) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'order not found', data: order })
    }
    res.status(StatusCodes.OK).json({ msg: 'user order', data: order });
})

exports.cancelOrder = catchAsync(async (req, res) => {
    const orderId = req.params.id
    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) return res.status(StatusCodes.NOT_FOUND).json({ msg: "order not found" });
    if (order.status === 'shipped') {
        return res.status(StatusCodes.BAD_REQUEST).json({ msg: 'you can not cancel a shipped order' });
    }
    order.status = 'canceled-by-user';
    await order.save();
    const cart = await Cart.findOne({ user: order.user._id })
    if (!cart) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart not found' })
    }
    cart.status = 'active';
    await cart.save()
    return res.status(StatusCodes.OK).json({ msg: 'order is canceled by user' })
})