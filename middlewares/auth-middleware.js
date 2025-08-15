const User = require('../models/user-model.js');
const jwt = require('jsonwebtoken')
const {StatusCodes} = require('http-status-codes')
const authenticate = async (req, res ,next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || authHeader.startsWith('Bearer ')) {
        res.status(StatusCodes.UNAUTHORIZED).json({msg: 'No Token Provided'});
    }
    const Token = authHeader.splite(' ')[1];
    try {
       const verifyToken = jwt.verify(Token,process.env.JWT_KEY);
       const user = User.findById(verifyToken.id).select('-password');
       req.user = user;
    } catch (error) {
        res.status(StatusCodes.FORBIDDEN).json({msg:'Token is not valid'});
    }
}

module.exports = {authenticate}