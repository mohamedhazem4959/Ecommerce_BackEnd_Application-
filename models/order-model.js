const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    status:{
        type:String,
        enum:['pending', 'preparing','ready-for-shipping' , 'shipped' , 'recevied' , 'rejected' , 'canceled-by-user' , 'canceled-by-admin'],
        required:true,
        default:'pending'
    },
    items: [
        {
            product:{
                type:mongoose.Schema.Types.ObjectId,
                ref:'Product',
                required:true
            },
            quantity:{
                type:Number,
                required:true,
                min:1
            },
            price:{
                type:Number,
                required:true,
            }
        }
    ],
    totalPrice:{
        type:Number,
        required:true
    },
    shippingAddress:{
        type:String,
        required:true
    }
},{timestamps:true})


orderSchema.virtual('users',{
    ref:'User',
    localField:'_id',
    foreignField:'user'
})


module.exports = new mongoose.model('Order' , orderSchema);