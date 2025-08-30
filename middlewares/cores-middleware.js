const cors = require('cors');

const corsOptions = {
    origin: function (origin, callback) {
        
        if (!origin) return callback(null, true);
        
        const allowedOrigins = process.env.ALLOWED_ORIGINS 
            ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
            : ['http://localhost:4200', 'http://localhost:3000' , 'http://localhost:51328' , 'http://localhost:56112' , 'http://localhost:56434']; 
        
            
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        } else {
            console.log('CORS blocked origin:', origin);
            return callback(new Error('CORS policy: origin not allowed'));
        }
    },
    credentials: true,
    methods: process.env.ALLOWED_METHODS 
        ? process.env.ALLOWED_METHODS.split(',').map(method => method.trim())
        : ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: process.env.ALLOWED_HEADERS
        ? process.env.ALLOWED_HEADERS.split(',').map(header => header.trim())
        : ['Content-Type', 'Authorization', 'X-Requested-With'],
    optionsSuccessStatus: parseInt(process.env.OPTIONS_SUCCESS_STATUS) || 200
}

module.exports = cors(corsOptions);
