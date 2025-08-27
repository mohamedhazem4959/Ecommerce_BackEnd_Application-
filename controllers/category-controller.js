const Category = require('../models/category-model.js');
const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../utils/catch-async-utils.js');
const { populate } = require('../models/user-model.js');

exports.getAllDeletedCategories = catchAsync(async (req, res) => {
    const categories = await Category.find({ isDeleted: true }).populate('subcategories');
    res.status(StatusCodes.OK).json({ msg: 'Deleted Categories are fetched', data: categories });
    if (!categories) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'No deleted categories found', data: categories })
    }
})

exports.getAllCategories = catchAsync(async (req, res) => {
    const categories = await Category.find({isDeleted:false}).populate({ path: 'subcategories', populate: [{ path: 'products' }, { path: 'subcategories', populate: { path: 'products' } } , {path:'parentCategory' , populate:{path:'parentCategory'}}] }).populate('products');
    res.status(StatusCodes.OK).json({ msg: 'categories are fetched', data: categories });
})

exports.getAllAdminCategories = catchAsync(async (req, res) => {
    const categories = await Category.find().populate({ path: 'subcategories', populate: [{ path: 'products' }, { path: 'subcategories', populate: { path: 'products' } } , {path:'parentCategory' , populate:{path:'parentCategory'}}] }).populate('products');
    res.status(StatusCodes.OK).json({ msg: 'categories are fetched', data: categories });
})

exports.getSingleCategory = catchAsync(async (req, res) => {
    const category = await Category.findOne({ route: req.params.route, isDeleted: false, isActive: true }).populate({ path: 'subcategories', populate: [{ path: 'products' }, { path: 'subcategories', populate: { path: 'products' } }] }).populate('products');
    if (category) {
        res.status(StatusCodes.OK).json({ msg: 'category found ', data: category });
    } else {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'category not found' });
    }
})

exports.addNewCategory = catchAsync(async (req, res) => {
    const { name, parentCategory, description } = req.body;
    const isSameDeleted = await Category.findOne({ name: name, isDeleted: true })

    if (isSameDeleted) {
        return res.status(StatusCodes.BAD_REQUEST).json({ msg: 'there is already deleted category with the same name you can restore it' })
    }
    const newCategory = await Category.create({ name, parentCategory, description });
    return res.status(StatusCodes.CREATED).json({ msg: 'New category is added successfully', data: newCategory });
})

exports.updateCategory = catchAsync(async (req, res) => {
    const { name, description, isActive } = req.body;
    const category = await Category.findOneAndUpdate({ route: req.params.route, isDeleted: false }, {
        name: name, description: description, isActive: isActive
    }, { new: true });
    if (!category) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'category not found' });
    } else {
        res.status(StatusCodes.OK).json({ msg: 'category is updated successfully', data: category });
    }
})

//soft delete
exports.deleteCategory = catchAsync(async (req, res) => {
    const category = await Category.findOneAndUpdate({ route: req.params.route, isDeleted: false }, { isDeleted: true, isActive: false }, { new: true });
    if (!category) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'category not found' });
    } else {
        res.status(StatusCodes.OK).json({ msg: 'category deleted successfully', data: category })
    }
})

exports.restoreCategory = catchAsync(async (req, res) => {
    const category = await Category.findOneAndUpdate({ route: req.params.route, isDeleted: true }, { isDeleted: false }, { new: true });
    if (!category) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: 'category is not found' });
    } else {
        res.status(StatusCodes.OK).json({ msg: `${category.name} is restored successfully`, data: category });
    }
})