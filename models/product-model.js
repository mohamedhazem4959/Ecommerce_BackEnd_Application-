const mongoose = require('mongoose');
const categoryModel = require('./category-model');
const slugify = require('slugify')
const productSchema = new mongoose.Schema({
    name: {
        type:String,
        required:true,
        trim:true,
        minlength:2,
        maxlength:100,
        unique:true,
        index:true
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
        min:0 
    },

    category: {
        type:mongoose.Schema.Types.ObjectId,
        ref:'Category',
        required:true
    },

    image:{
        type:String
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
        unique:true,
        index:true
    }
},{timestamps:true})


productSchema.pre('save', function (next) {
    if (this.isModified('name')) {
        this.route = slugify(this.name, { lower: true, strict: true })
    }
    next();
})

productSchema.pre('findOneAndUpdate', function (next) {
    const update = this.getUpdate()
    if (update.name) {
        update.route = slugify(update.name, { lower: true, strict: true })
    }
    next();
})

module.exports = mongoose.model('Product' , productSchema);
