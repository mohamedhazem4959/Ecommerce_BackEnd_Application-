const express = require('express');
const Product = require('../models/product-model.js')
const { authenticate } = require('../middlewares/auth-middleware');
const { authorize } = require('../middlewares/role-middleware')
const { addNewProduct, getAllUserProducts, filterProductsByPrice, filterProductsByCategory, getSingleProduct, updateProduct, deleteProduct , restoreProduct,getAllAdminProducts } = require('../controllers/product-controller')
const { upload } = require('../middlewares/upload-middleware')
const paginate = require('../middlewares/paginate-middleware.js');
const categoryFilterMiddleware = require('../middlewares/categoryFilter-middleware.js')
const router = express.Router();

router.post('/', authenticate, authorize('admin'), upload.single('image'), addNewProduct);

router.get('/products',paginate(Product), getAllUserProducts);

router.get('/dashboard/products',authenticate,authorize('admin'), getAllAdminProducts);

router.get('/filterd/price',paginate(Product), filterProductsByPrice);

router.get('/filterd/category/:route',categoryFilterMiddleware,paginate(Product), filterProductsByCategory);

router.get('/:route', getSingleProduct)

router.get('/dashboard/:route', getSingleProduct)

router.put('/:route', authenticate, authorize('admin'), upload.single('image'), updateProduct)

router.patch('/:route', authenticate, authorize('admin'), deleteProduct)

router.patch('/restore/:route', authenticate ,authorize('admin') ,restoreProduct )

module.exports = router