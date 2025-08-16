const express = require('express');
const { getAllCategories, getSingleCategory, updateCategory, deleteCategory, restoreCategory, addNewCategory,getAllDeletedCategories } = require('../controllers/category-controller.js');
const { authenticate } = require('../middlewares/auth-middleware.js');
const { authorize } = require('../middlewares/role-middleware.js');
const router = express.Router();

router.get('/deleted' , authenticate , authorize('admin') , getAllDeletedCategories) 

router.get('/', getAllCategories);

router.get('/:route', getSingleCategory); 

router.post('/', authenticate, authorize('admin'), addNewCategory); 

router.put('/:route', authenticate, authorize('admin'), updateCategory); 

router.patch('/delete/:route', authenticate, authorize('admin'), deleteCategory); 

router.patch('/restore/:route', authenticate, authorize('admin'), restoreCategory); 

module.exports = router