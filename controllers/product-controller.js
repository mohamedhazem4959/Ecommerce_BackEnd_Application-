const Product = require('../models/product-model.js');
const catchAsync = require('../utils/catch-async-utils.js');
const { StatusCodes } = require('http-status-codes')

exports.addNewProduct = catchAsync(async (req, res) => {
    const { name, description, stock, price, category } = req.body;
    const isSameDeleted = await Product.findOne({name:name , isDeleted:true })
    if (isSameDeleted) {
        return res.status(StatusCodes.BAD_REQUEST).json({ msg: 'there is already deleted category with the same name you can restore it' })
    }
    const imgUrl = req.file ? req.file.filename : '';
    const newProduct = await Product.create({ name , description, stock , price, category,imgUrl});
    return res.status(StatusCodes.CREATED).json({ msg: 'New product is added successfully', data: newProduct });

})

exports.getAllProducts = catchAsync(async (req,res) => {
    const products = await Product.find({ isDeleted: false, isActive: false});
    res.status(StatusCodes.OK).json({msg:'products list' , data: res.paginatedResult})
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
        data: products
    });
});


exports.filterProductsByCategory = catchAsync(async (req, res) => {
    const route = req.params.route;
    
    // First find the category by its route
    const category = await require('../models/category-model.js').findOne({ route: route, isDeleted: false, isActive: true });
    
    if (!category) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Category not found' });
    }

    // Then find products that belong to this category
    const products = await Product.find({ 
        category: category._id, 
        isDeleted: false, 
        isActive: true 
    }).populate('category');

    res.status(StatusCodes.OK).json({
        msg: 'Filtered products list', 
        data: products 
    });
});


exports.getSingleProduct = catchAsync( async (req,res) => {
    const route = req.params.route;
    const product = await Product.findOne({route:route, isDeleted:false});
    if(!product) res.status(StatusCodes.NOT_FOUND).json({msg:'product not found'})
    res.status(StatusCodes.OK).json({msg:`${product.name} found` , data:product})
})


exports.updateProduct = catchAsync(async (req, res) => {
    const { name, description, isActive, price, category } = req.body;

    const updateData = { name, description, isActive, price, category };
    if (req.file) {
        updateData.image = req.file.filename;
    }
    
    const product = await Product.findOneAndUpdate({ route: req.params.route, isDeleted: false },updateData , { new: true });
    if (!product) {
         res.status(StatusCodes.NOT_FOUND).json({ msg: 'product not found' });
    } else {
         res.status(StatusCodes.OK).json({ msg: 'product is updated successfully', data: product });
    }
})

//soft delete the product
exports.deleteProduct = catchAsync(async (req, res) => {
    const product = await Product.findOneAndUpdate({ route: req.params.route, isDeleted: false }, { isDeleted: true, isActive: false }, { new: true });
    if (!product) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'product not found' });
    } else {
        res.status(StatusCodes.OK).json({ msg: 'product deleted successfully', data: product })
    }
})
