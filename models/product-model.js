const mongoose = require('mongoose');
const categoryModel = require('./category-model');

const productSchema = new mongoose.Schema({
    name: {
        type:String,
        required:true,
        trim:true,
        minlength:2,
        maxlength:100
    },
    stock:{
        type:Number,
        required:true,
        min:0
    },

    description: {
        type:String,
        required:true,
        trim:true
    },

    price:{
        type:Number,
        required:true,
        min:0 // To avoid the -ve prices
    },

    category: {
        type:mongoose.Schema.Types.ObjectId,
        ref:'Category',
        required:true
    },

    images:{
        type:[String],
        default:[],
    },

    isDeleted:{
        type:Boolean,
        default:false
    },

    isActive:{
        type:Boolean,
        default:true
    },

    route: {
        type: String,
        required: true,
        unique:true
    }
},{timestamps:true})

module.exports = mongoose.model('Product' , productSchema);