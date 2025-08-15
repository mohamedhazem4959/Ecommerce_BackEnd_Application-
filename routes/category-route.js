const express = require('express');
const { getAllCategories, getSingleCategory, updateCategory, deleteCategory, restoreCategory, addNewCategory } = require('../controllers/category-controller.js');
const { authenticate } = require('../middlewares/auth-middleware.js');
const { authorize } = require('../middlewares/role-middleware.js');
const router = express.Router();


router.get('/', getAllCategories);
router.get('/:route', getSingleCategory);
router.post('/', authenticate, authorize('admin'), addNewCategory);
router.put('/:id', authenticate, authorize('admin'), updateCategory);
router.patch('/delete/:id', authenticate, authorize('admin'), deleteCategory);
router.patch('/restore', authenticate, authorize('admin'), restoreCategory);

module.exports = router