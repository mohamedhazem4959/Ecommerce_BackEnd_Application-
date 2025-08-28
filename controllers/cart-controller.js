const Cart = require('../models/cart-model.js');
const Product = require('../models/product-model.js');
const catchAsync = require('../utils/catch-async-utils.js');
const { StatusCodes } = require('http-status-codes')

exports.getCart = catchAsync(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id /*status: 'active'*/ }).populate({ path: 'items.product' });
    if (!cart) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Cart is empty' })
    }
    await cart.populate({path:'user' , select:'-password'})
    res.status(StatusCodes.OK).json({ msg: 'your cart', data: cart })
})

exports.updatedPrice = catchAsync(async (req,res) => {

    const { newPrice, productName } = req.body;
    console.log(req.body);
    
    const cart = await Cart.findOne({ user: req.user._id }).populate({ path: 'items.product' });
    if (!productName || newPrice == null) {
        return res.status(400).json({ msg: 'Product ID and new price are required.' });
    }
        if (!cart) {
        return res.status(404).json({ msg: 'Cart not found' });
    }
     const itemIndex = cart.items.findIndex(item => item.product.name === productName);

    if (itemIndex === -1) {
        return res.status(404).json({ msg: 'Product not found in cart.' });
    }

    cart.items[itemIndex].price = newPrice;

    cart.totalPrice = cart.items.reduce((acc, item) => acc + item.quantity * item.price, 0);

    await cart.save();

    res.status(200).json({ msg: 'Price updated successfully', data: cart });
    
})




exports.addToCart = catchAsync(async (req, res) => {
    const { productId, quantity } = req.body;
    const userId = req.user._id;

    const product = await Product.findOne({ _id: productId, isDeleted: false, isActive: true });
    if (!product) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'product is not found' })
    }


    let cart = await Cart.findOne({ user: req.user._id /*status: 'active'*/ }).populate('items-product');
    if (!cart) {
        cart = new Cart({
            user: userId,
            items: [{ product: productId, quantity, price: product.price }]
        })
    await cart.populate({path:'user' , select:'-password'})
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

    return res.status(StatusCodes.OK).json({ msg: `${product.name} is added to cart`, data: cart });
})

exports.updateQuantity = catchAsync(async (req, res) => {
    const  route  = req.params.route;
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id /*status: 'active'*/ }).populate('items.product');
    if (!cart) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart is empty' });
    }
    await cart.populate({path:'user' , select:'-password'})

    const item = cart.items.find(i => i.product.route === route)
    if (!item) return res.status(StatusCodes.NOT_FOUND).json({ msg: 'product not in the cart' });
    item.quantity = quantity;
    cart.totalPrice = cart.items.reduce((acc, item) => acc + item.quantity * item.price, 0)
    await cart.save();
    res.status(StatusCodes.OK).json({ msg: 'quantity updated', data: cart })

})

exports.removeProduct = catchAsync(async (req, res) => {
    const  route  = req.params.route;
    const cart = await Cart.findOne({ user: req.user._id /*status: 'active'*/ }).populate('items.product');
    if (!cart) res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart is empty' });
    await cart.populate({path:'user' , select:'-password'})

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
    const cart = await Cart.findOne({ user: req.user._id /*status: 'active'*/ });
    if (!cart) res.status(StatusCodes.NOT_FOUND).json({ msg: 'cart is empty' });
    cart.items.length = 0;
    await cart.save();
    res.status(StatusCodes.OK).json({ msg: 'cart is cleared', data: cart });
})