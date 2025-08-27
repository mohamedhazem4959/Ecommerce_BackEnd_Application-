const Testimonial = require('../models/testimonial-model');
const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../utils/catch-async-utils')

exports.createTestimonial = catchAsync(async (req, res) => {
    const { message, rating } = req.body
    const testimonial = await Testimonial.create({
        user: req.user._id,
        message: message,
        rating:rating
    });
    res.status(StatusCodes.CREATED).json({ msg: 'Testimonial added', data: testimonial });
})

exports.getAllTestimonials = catchAsync(async (req, res) => {
    const testimonials = await Testimonial.find({isDeleted: false})
    .populate({path:'user' , select:'name'})
    res.status(StatusCodes.OK).json({ msg: 'All testimonials', data: testimonials });
})
exports.getAllTestimonialsAdmin = catchAsync(async (req, res) => {
    const testimonials = await Testimonial.find()
    .populate({path:'user' , select:'name'})
    res.status(StatusCodes.OK).json({ msg: 'All testimonials', data: testimonials });
})

exports.updateTestimonial = catchAsync(async (req, res) => {
    const { message } = req.body
    const testimonialId = req.params.id
    const testimonial = await Testimonial.findById(testimonialId);
    if (!testimonial) {
      return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Testimonial not found' });
    }
    if (testimonial.user.toString() !== req.user._id.toString()) {
      return res.status(StatusCodes.FORBIDDEN).json({ msg: 'Not authorized to update this testimonial' });
    }

    testimonial.message = message|| testimonial.message;
    await testimonial.save();

    res.status(StatusCodes.OK).json({ msg: 'Testimonial updated', data: testimonial });
});

exports.deleteTestimonial = catchAsync(async (req, res) => {
    const testimonialId = req.params.id
    const testimonial = await Testimonial.findOne({_id:testimonialId , isDeleted: false});
    if (!testimonial) {
      return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Testimonial not found' });
    }
    if (testimonial.user.toString() !== req.user._id.toString()) {
      return res.status(StatusCodes.FORBIDDEN).json({ msg: 'Not authorized to delete this testimonial' });
    }
    testimonial.isDeleted = true;
    res.status(StatusCodes.OK).json({ msg: 'Testimonial deleted', data: testimonial });
});

exports.deleteTestimonialAdmin = catchAsync(async (req, res) => {
    const testimonialId = req.params.id
    const testimonial = await Testimonial.findByIdAndUpdate(testimonialId , {isDeleted:true} , {new:true});
    if (!testimonial) {
      return res.status(StatusCodes.NOT_FOUND).json({ msg: 'Testimonial not found' });
    }
    res.status(StatusCodes.OK).json({ msg: 'Testimonial deleted', data: testimonial });
});
