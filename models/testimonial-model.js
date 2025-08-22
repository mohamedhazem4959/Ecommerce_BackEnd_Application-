const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
    message: { type: String, required: true },
  },
  { timestamps: true } 
);

testimonialSchema.virtual('users',{
    ref:'User',
    localField:'_id',
    foreignField:'user'
})


module.exports = mongoose.model('Testimonial', testimonialSchema);
