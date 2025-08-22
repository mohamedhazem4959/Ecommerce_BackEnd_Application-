const express = require('express');
const router = express.Router();
const {createTestimonial , getAllTestimonials, updateTestimonial,deleteTestimonial} = require('../controllers/testimonial-controller');
const {authenticate} = require('../middlewares/auth-middleware.js')
const {authorize} = require('../middlewares/role-middleware.js')

router.get('/', getAllTestimonials);

router.post('/',authenticate , authorize('user'), createTestimonial);

router.put('/:id',authenticate , authorize('user'), updateTestimonial);

router.delete('/:id',authenticate , authorize('user'), deleteTestimonial);

module.exports = router;
