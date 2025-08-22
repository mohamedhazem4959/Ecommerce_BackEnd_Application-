const mongoose = require('mongoose');

const report = new mongoose.Schema({
    type: {
        type: String,
        enum: ['sales', 'users', 'products'],
        required: true
    },

    sales: {
        monthlySales: [
            {
                month: { type: Number },
                totalRevenue: { type: Number, default: 0 },
                totalOrders: { type: Number, default: 0 }
            }
        ],
        overall: {
            totalRevenue: { type: Number, default: 0 },
            totalOrders: { type: Number, default: 0 }
        }
    },
    users: {
        totalUsers: { type: Number, default: 0 },
        newUsersThisMonth: { type: Number, default: 0 }
    },

    products: {
        topProducts: [
            {
                product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
                totalSold: { type: Number, default: 0 }
            }
        ],
        lowStock: [
            {
                product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
                stock: { type: Number, default: 0 }
            }
        ]
    },

    generatedAt: { type: Date, default: Date.now }
}, { timestamps: true })

module.exports = mongoose.model('Report', reportSchema)