const User = require('../models/user-model.js');
const catchAsync = require('../utils/catch-async-utils')

exports.getUser = (catchAsync(async (req,res) => {
    const user = await User.findOne({_id:req.user._id});
    if (!user) {
        res.status(404).json({msg: 'user not found'})
    }
    res.status(200).json({msg:'user data' , data:user})
}))