const {StatusCodes} = require('http-status-codes')
const Category = require('../models/category-model.js')
const catchAsync = require('../utils/catch-async-utils.js');

const categoryFilterMiddleware = catchAsync(async (req, res, next) => {
  const route = req.params.route;
  const category = await Category.findOne({ route: route, isDeleted: false, isActive: true });
  
  if (!category) {
    return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Category not found' });
  }

  const subCategories = await Category.find({ 
    parentCategory: category._id, 
    isDeleted: false, 
    isActive: true 
  }).select('-isDeleted -isActive');

  req.filterQuery = { 
    category: category._id, 
    isDeleted: false, 
    isActive: true 
  };
  req.subCategories = subCategories;
  next();
});

module.exports = categoryFilterMiddleware;