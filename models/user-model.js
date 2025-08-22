const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required: true,
        trim:true
    },
    phoneNumber:{
        type:String,
        required: true,
        minlength: 11,
        maxlength:11,
        unique:true
    },
    email:{
        type:String,
        required:true,
        trim:true,
        unique:true,
        lowercase:true
    },
    password:{
        type:String,
        required:true
    },
    shippingAddress:{
        type:String,
        default:''
    },
    role:{
        type:String,
        enum:['admin', 'user']
    }
},{timestamps:true});


userSchema.methods.correctPassword = async function (inputPassword) {
    return await bcrypt.compare(inputPassword , this.password);
};


userSchema.pre('save' , async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    this.password = await bcrypt.hash(this.password , 12);
    next();
})


module.exports = mongoose.model('User' , userSchema);