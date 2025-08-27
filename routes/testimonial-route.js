const express = require('express');
const router = express.Router();
const {createTestimonial , getAllTestimonials, updateTestimonial,deleteTestimonial,deleteTestimonialAdmin ,getAllTestimonialsAdmin} = require('../controllers/testimonial-controller');
const {authenticate} = require('../middlewares/auth-middleware.js')
const {authorize} = require('../middlewares/role-middleware.js')

router.get('/', getAllTestimonials);

router.get('/admin',authenticate,authorize('admin'), getAllTestimonialsAdmin);

router.post('/',authenticate , authorize('user'), createTestimonial);

 router.put('/:id',authenticate , authorize('user'), updateTestimonial);

router.patch('/user/:id',authenticate, deleteTestimonial);

router.patch('/admin/:id',authenticate, authorize('admin'), deleteTestimonialAdmin);

module.exports = router;
