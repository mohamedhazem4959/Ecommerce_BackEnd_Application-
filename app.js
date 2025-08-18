const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/connectDB.js');
const authRoute = require('./routes/auth-route.js');
const categoryRoute = require('./routes/category-route.js');
const productRoute = require('./routes/product-route.js')
const helmet = require('helmet')
//const mongo_sanitize = require('express-mongo-sanitize');
const rate_limit = require('express-rate-limit');
const sanitizeBody = require('./middlewares/sanitize-middleware.js');
//error handler
const AppError = require('./utils/app-error-utils.js');
const globalErrorHandler=require('./middlewares/error-handler-middleware.js');
const { addNewProduct } = require('./controllers/product-controller.js');

dotenv.config();
const app = express();
app.use(express.json());
app.use(sanitizeBody);

app.use(helmet());

const limiter = rate_limit({
    windowMS: 15*60*1000,
    max:100,
    message:'Too many requests, please try again'
})

app.use(limiter)

const port = process.env.PORT;
app.use('/api/auth' , authRoute)
app.use('/api/category' , categoryRoute)
app.use('/api/product' , productRoute)
connectDB();

app.use((req,res,next)=>{
    next(new AppError(`Can't find ${req.originalUrl} on this server`))
})

app.use(globalErrorHandler)

app.listen(port , () => {
    console.log('server is on port: ' + port);
})