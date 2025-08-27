const express = require('express');
const router = express.Router();
const {getUserReport , getSalesReport , getProductReport} = require('../controllers/report-controller.js')
const {authenticate} = require('../middlewares/auth-middleware.js')
const {authorize} = require('../middlewares/role-middleware.js')

router.get('/userReport' , authenticate , authorize('admin') , getUserReport)

router.get('/salesReport' , authenticate , authorize('admin') , getSalesReport)

router.get('/productReport' , authenticate , authorize('admin') , getProductReport)
module.exports = router