const Product = require('../models/product-model.js');
const catchAsync = require('../utils/catch-async-utils.js');
const { StatusCodes } = require('http-status-codes')

exports.addNewProduct = catchAsync(async (req, res) => {
    const { name, description, stock, price, category } = req.body;
    const isSameDeleted = await Product.findOne({ name: name, isDeleted: true })
    if (isSameDeleted) {
        return res.status(StatusCodes.BAD_REQUEST).json({ msg: 'there is already deleted category with the same name you can restore it' })
    }

    const image = req.file ? req.file.filename : '';
    console.log('Image filename:', image);

    const newProduct = await Product.create({ name, description, stock, price, category, image });
    return res.status(StatusCodes.CREATED).json({ msg: 'New product is added successfully', data: newProduct });

})

exports.getAllUserProducts = catchAsync(async (req, res) => {
    let products = res.paginatedResult.result;
    products = products.filter(p => p.isActive && !p.isDeleted);
    products = products.filter(p => {
    if (!p.category) return true;
    return p.category.isActive && !p.category.isDeleted;
  });
    return res.status(StatusCodes.OK).json({
        msg: 'products list', data: {
            ...res.paginatedResult,
            result: products
        }
    });
})

exports.getAllAdminProducts = catchAsync(async (req, res) => {
    const products = await Product.find().populate('category');
    return res.status(StatusCodes.OK).json({ msg: 'product list', data: products })
})

exports.filterProductsByPrice = catchAsync(async (req, res) => {
    let queryObj = {};

    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;

    if (minPrice !== null || maxPrice !== null) {
        queryObj.price = {};
        if (minPrice !== null) queryObj.price.$gte = minPrice;
        if (maxPrice !== null) queryObj.price.$lte = maxPrice;
    }

    const products = await Product.find(queryObj);

    res.status(StatusCodes.OK).json({
        status: "success",
        msg: 'Filtered products list',
        data: res.paginatedResult
    });
});


exports.filterProductsByCategory = catchAsync(async (req, res) => {

    res.status(StatusCodes.OK).json({
        msg: 'Filtered products list',
        data: res.paginatedResult,
        subCategories: req.subCategories
    });
});


exports.getSingleProduct = catchAsync(async (req, res) => {
    const route = req.params.route;
    const product = await Product.findOne({ route: route, isDeleted: false });
    if (!product) res.status(StatusCodes.NOT_FOUND).json({ msg: 'product not found' })
    res.status(StatusCodes.OK).json({ msg: `${product.name} found`, data: product })
})


exports.updateProduct = catchAsync(async (req, res) => {
    const { name, description, isActive, price, category, stock } = req.body;

    const updateData = { name, description, isActive, price, category, stock };
    if (req.file) {
        updateData.image = req.file.filename;
    }

    const product = await Product.findOneAndUpdate({ route: req.params.route, isDeleted: false }, updateData, { new: true }).populate('category');
    if (!product) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'product not found' });
    } else {
        res.status(StatusCodes.OK).json({ msg: 'product is updated successfully', data: product });
    }
})

//soft delete the product
exports.deleteProduct = catchAsync(async (req, res) => {
    const product = await Product.findOneAndUpdate({ route: req.params.route, isDeleted: false }, { isDeleted: true }, { new: true });
    if (!product) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'product not found' });
    } else {
        res.status(StatusCodes.OK).json({ msg: 'product deleted successfully', data: product })
    }
})


exports.restoreProduct = catchAsync(async (req, res) => {
    const product = await Product.findOneAndUpdate({ route: req.params.route, isDeleted: true }, { isDeleted: false }, { new: true });
    if (!product) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'product is not found' });
    } else {
        res.status(StatusCodes.OK).json({ msg: `${product.name} is restored successfully`, data: product });
    }
})
