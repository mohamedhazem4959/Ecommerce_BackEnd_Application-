const Order = require('../models/order-model.js');
const Cart = require('../models/cart-model.js');
const { clearCart } = require('../controllers/cart-controller.js')
const Product = require('../models/product-model.js');
const catchAsync = require('../utils/catch-async-utils.js');
const { StatusCodes } = require('http-status-codes');
const { default: mongoose } = require('mongoose');

exports.createOrder = catchAsync(async (req, res) => {
    const userId = req.user._id;
    let cart = await Cart.findOne({ user: userId, status: 'active' }).populate('items.product');
    if (!cart || cart.items.length === 0) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart is empty', data: cart });
    }
    console.log('found the cart')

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
        totalPrice: totalPrice,
        shippingAddress: ' ',
        status: 'pending'
    });

    await order.save()

    cart.items = [];
    cart.status = 'ordered';
    await cart.save()

    await order.populate({
        path: 'user',
        select: '-password'
    })
    return res.status(StatusCodes.CREATED).json({ msg: 'Order placed', data: order })
})

exports.ProcessOrderStock = catchAsync(async (req, res) => {
    const { shippingAddress } = req.body
    const userId = req.user._id;

    const order = await Order.findOne({ user: userId, status: 'pending' }).populate('items.product');
    if (!order || !order.items.length) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'No pending order found or order is empty' });
    }

    console.log('found the order for stock update');

    const session = await mongoose.startSession();
    session.startTransaction();
    console.log('start transaction');
    
    try {
        for (const item of order.items) {
            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: item.product._id,
                    stock: { $gte: item.quantity }
                },
                { $inc: { stock: -item.quantity } },
                { new: true, session }
            );
            if (!updatedProduct) {
                console.log('error here stock');
                throw new Error(`Not enough stock for the product ${item.product.name}`);
                
            }
            
        }
        order.shippingAddress = shippingAddress

        order.status = 'preparing';
        await order.save({ session });

        await session.commitTransaction();
        session.endSession();
        console.log('done');
        
        await order.populate({
            path: 'user',
            select: '-password'
        });

        return res.status(StatusCodes.OK).json({ msg: 'Stock updated successfully', data: order });
    } catch (error) {
        console.log('end error');
        
        await session.abortTransaction();
        session.endSession();
        throw error; 
    }
});

//for user
exports.placeOrder = catchAsync(async (req, res) => {

    const { shippingAddress } = req.body
    console.log('take the add')
    const userId = req.user._id;
    let cart = await Cart.findOne({ user: userId, status: 'active' }).populate('items.product');
    if (!cart || cart.items.length === 0) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart is empty', data: cart });
    }
    console.log('found the cart')

    const session = await mongoose.startSession();
    session.startTransaction();
    const totalPrice = cart.items.reduce((sum, item) => {
        return sum + (item.product.price * item.quantity);
    }, 0);

    const order = new Order({

        user: userId,
        items: cart.items.map(item => ({
            product: item.product._id,
            quantity: item.quantity,
            price: item.price
        })),
        totalPrice: totalPrice,
        shippingAddress,
        status: 'pending'
    });

    await order.save({ session })

    for (const item of cart.items) {
        const updatedProduct = await Product.findOneAndUpdate({
            _id: item.product._id,
            stock: { $gte: item.quantity }
        },
            { $inc: { stock: -item.quantity } },
            { new: true, session }
        )
        if (!updatedProduct) {
            throw new Error(`Not enough stock for the product ${item.product.name}`);
        }
    }

    cart.items = [];
    cart.status = 'ordered';
    await cart.save({ session })

    await session.commitTransaction();
    session.endSession();

    await order.populate({
        path: 'user',
        select: '-password'
    })
    return res.status(StatusCodes.CREATED).json({ msg: 'Order placed', data: order })

})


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