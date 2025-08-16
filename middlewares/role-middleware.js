const { StatusCodes } = require('http-status-codes')

const authorize = (...allowedRoles)=>{
    return (req,res,next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(StatusCodes.FORBIDDEN).json({msg:'Access denied'});
        }
        next();
    }
}

module.exports = { authorize }