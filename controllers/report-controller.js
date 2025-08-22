const Order = require('../models/order-model.js')
const User = require('../models/user-model.js')
const Product = require('../models/product-model.js')
const mongoose = require('mongoose')

exports.getSalesReport = async (req, res) => {
  try {
    const sales = await Order.aggregate([
      { $match: { status: 'completed' } }, 
      {
        $group: {
          _id: { $month: '$createdAt' }, 
          totalRevenue: { $sum: '$totalPrice' },
          totalOrders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ])

    const total = await Order.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' },
          totalOrders: { $sum: 1 }
        }
      }
    ])

    res.json({
      status: 'success',
      monthlySales: sales,
      overall: total[0] || { totalRevenue: 0, totalOrders: 0 }
    })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
}

exports.getUserReport = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
    })

    res.json({
      status: 'success',
      totalUsers,
      newUsersThisMonth
    })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
}

exports.getProductReport = async (req, res) => {
  try {
    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalSold: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' }
    ])

    const lowStock = await Product.find({ stock: { $lte: 5 } }).select('name stock')

    res.json({
      status: 'success',
      topProducts,
      lowStock
    })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
}
