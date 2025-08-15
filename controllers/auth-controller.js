const User = require('../models/user-model.js');
const { StatusCodes } = require('http-status-codes');
const jwt = require('jsonwebtoken');

const signToken = (user) => {
    return jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_KEY, { expiresIn: process.env.JWT_LIFETIME })
}

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(StatusCodes.BAD_REQUEST).json({msg:'please provide email and password'})
        }
        const user = await User.findOne({ email });
        if (!user || !(await user.correctPassword(password))) {
            res.status(StatusCodes.UNAUTHORIZED).json({ msg: 'Invalid email or password' });
        } else {
            res.status(StatusCodes.OK).json({ msg: 'logged in', token: signToken(user) });
        }
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg:'Login failed' , err: err.message})
    }
}


exports.register = (role) => {
    return async (req, res) => {
        try {
            const { name, phoneNumber, email, password } = req.body;
            await User.create({ name, phoneNumber, email, password, role });
            res.status(StatusCodes.CREATED).json({ mg: `${role} registerd successfully` });
        }
        catch (error) {
            res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ msg: `faild to register ${role}`, err: err.message });
        }
    }
}