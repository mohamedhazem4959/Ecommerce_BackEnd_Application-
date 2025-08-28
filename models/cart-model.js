const mongoose = require('mongoose');


const cartItemSchema = new mongoose.Schema({
    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Product',
        required:true
    },
    quantity:{
        type:Number,
        required:true,
        min:1,
        default:1
    },
    price:{
        type:Number,
        required:true
    }
},{_id:false});



const cartSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
        unique:true
    },

    items:[cartItemSchema],
    totalPrice:{
        type:Number,
        required:true,
        default:0
    },
    // status:{
    //     type:String,
    //     enum:['active' , 'ordered'],
    //     default:'active'
    // }
},{timestamps:true})



cartSchema.virtual('items-product' , {
    ref:'Product',
    localField: '_id',
    foreignField: 'items'
}) 

cartSchema.virtual('users' , {
    ref:'User',
    localField: '_id',
    foreignField: 'user'
})


module.exports = mongoose.model('Cart' , cartSchema); 