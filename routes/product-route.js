const express = require('express');
const Product = require('../models/product-model.js')
const { authenticate } = require('../middlewares/auth-middleware');
const { authorize } = require('../middlewares/role-middleware')
const { addNewProduct, getAllProducts, filterProductsByPrice, filterProductsByCategory, getSingleProduct, updateProduct, deleteProduct } = require('../controllers/product-controller')
const { upload } = require('../middlewares/upload-middleware')
const paginate = require('../middlewares/paginate-middleware.js');
const router = express.Router();

router.post('/', authenticate, authorize('admin'), upload.single('image'), addNewProduct);
router.get('/products', paginate(Product), getAllProducts);
router.get('/filterd/price', filterProductsByPrice);
router.get('/filterd/category/:route', filterProductsByCategory);
router.get('/:route', getSingleProduct)
router.put('/:route', authenticate, authorize('admin'), upload.single('image'), updateProduct)
router.patch('/:route', authenticate, authorize('admin'), deleteProduct)

module.exports = router