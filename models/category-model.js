const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,
        unique:true
    },
    description:{
        type:String,
        trim:true
    },

    parentCategory:{
        type:mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default:null // to check if is a parent or sub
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

module.exports = mongoose.model('Category' , categorySchema);