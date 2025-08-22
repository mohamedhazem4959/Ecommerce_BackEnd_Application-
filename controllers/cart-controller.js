const Cart = require('../models/cart-model.js');
const Product = require('../models/product-model.js');
const catchAsync = require('../utils/catch-async-utils.js');
const { StatusCodes } = require('http-status-codes')

exports.getCart = catchAsync(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id, status: 'active' }).populate({ path: 'items.product' });
    await cart.populate({path:'user' , select:'-password'})
    if (!cart) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Cart is empty' })
    }
    res.status(StatusCodes.OK).json({ msg: 'your cart', data: cart })
})

exports.addToCart = catchAsync(async (req, res) => {
    const { productId, quantity } = req.body;
    const userId = req.user._id;

    const product = await Product.findOne({ _id: productId, isDeleted: false, isActive: true });
    if (!product) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'product is not found' })
    }


    let cart = await Cart.findOne({ user: req.user._id, status: 'active' }).populate('items-product');
    await cart.populate({path:'user' , select:'-password'})
    if (!cart) {
        cart = new Cart({
            user: userId,
            items: [{ product: productId, quantity, price: product.price }]
        })
    } else {
        const itemIndex = cart.items.findIndex(i => i.product.toString() === productId);
        if (itemIndex > -1) {
            cart.items[itemIndex].quantity += quantity;
        }
        else {
            cart.items.push({ product: productId, quantity, price: product.price })
        }
    }

    cart.totalPrice = cart.items.reduce((acc, item) => acc + item.quantity * item.price, 0)
    await cart.save();

    res.status(StatusCodes.OK).json({ msg: `${product.name} is added to cart`, data: cart });
})

exports.updateQuantity = catchAsync(async (req, res) => {
    const { route } = req.params;
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id, status: 'active' }).populate('items.product');
    await cart.populate({path:'user' , select:'-password'})
    if (!cart) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart is empty' });
    }

    const item = cart.items.find(i => i.product.route === route)
    if (!item) return res.status(StatusCodes.NOT_FOUND).json({ msg: 'product not in the cart' });
    item.quantity = quantity;
    cart.totalPrice = cart.items.reduce((acc, item) => acc + item.quantity * item.price, 0)
    await cart.save();
    res.status(StatusCodes.OK).json({ msg: 'quantity updated', data: cart })

})

exports.removeProduct = catchAsync(async (req, res) => {
    const { route } = req.params;
    const cart = await Cart.findOne({ user: req.user._id, status: 'active' }).populate('items.product');
    await cart.populate({path:'user' , select:'-password'})
    if (!cart) res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart is empty' });

    const itemIndex = cart.items.findIndex(i => i.product.route === route);
    if (itemIndex === -1) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'product not in the cart' });
    }
    cart.items.splice(itemIndex, 1);
    cart.totalPrice = cart.items.reduce((acc, item) => acc + item.quantity * item.price, 0)
    await cart.save();
    res.status(StatusCodes.OK).json({ msg: 'product is removed', data: cart })
})


exports.
clearCart = catchAsync(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id, status: 'active' });
    if (!cart) res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart is empty' });
    cart.items.length = 0;
    await cart.save();
    res.status(StatusCodes.OK).json({ msg: 'cart is cleared', data: cart });
})