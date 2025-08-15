const mongoose = require('mongoose');
const slugify = require('slugify');
const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    description: {
        type: String,
        trim: true
    },

    parentCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null // to check if is a parent or sub
    },

    isDeleted: {
        type: Boolean,
        default: false
    },

    isActive: {
        type: Boolean,
        default: true
    },

    route: {
        type: String,
        required: true,
        unique: true
    }
}, { timestamps: true })

categorySchema.pre('save', function (next) {
    if (this.isModified('name')) {
        this.route = slugify(this.name, { lower: true, strict: true })
    }
    next();
})

categorySchema.pre('findOneAndUpdate', function (next) {
    const update = this.getUpdate()
    if (update.name) {
        update.route = slugify(update.name, { lower: true, strict: true })
    }
    next();
})


module.exports = mongoose.model('Category', categorySchema);