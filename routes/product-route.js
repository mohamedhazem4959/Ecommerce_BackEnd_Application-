const express = require('express');
const {authenticate} = require('../middlewares/auth-middleware');
const {authorize} = require('../middlewares/role-middleware')
const {addNewProduct , getAllProducts, filterProductsByPrice , filterProductsByCategory , getSingleProduct, updateProduct} = require('../controllers/product-controller')
const {upload} = require('../middlewares/upload-middleware')

const router = express.Router();

router.post('/' , authenticate , authorize('admin'), upload.single('image'), addNewProduct);
router.get('/products' , getAllProducts);
router.get('/filterd/price' , filterProductsByPrice);
router.get('/filterd/category/:route' , filterProductsByCategory);
router.get('/:route' , getSingleProduct )
router.put('/:route', authenticate , authorize('admin'), upload.single('image') , updateProduct)

module.exports = router