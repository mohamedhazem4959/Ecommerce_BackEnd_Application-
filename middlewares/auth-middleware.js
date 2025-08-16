const User = require('../models/user-model.js');
const jwt = require('jsonwebtoken')
const { StatusCodes } = require('http-status-codes')
const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(StatusCodes.UNAUTHORIZED).json({ msg: 'No Token Provided' });
    }
    const Token = authHeader.split(' ')[1];
    try {
        const verifyToken = jwt.verify(Token, process.env.JWT_KEY);
        const user = await User.findById(verifyToken.id).select('-password');
        if (!user) {
            return res.status(StatusCodes.UNAUTHORIZED).json({ msg: 'User not found' });
        }
        req.user = user;
        next();
    } catch (error) {
        res.status(StatusCodes.FORBIDDEN).json({ msg: 'Token is not valid' });
    }
}

module.exports = { authenticate }