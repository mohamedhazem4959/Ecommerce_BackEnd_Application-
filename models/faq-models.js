const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema({
    question:{
        type:String,
        required:true
    },
    Answer:{
        type:String,
        required:true
    }
})

module.exports = new mongoose.model('FAQ' , faqSchema);