const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/connectDB.js');
const authRoute = require('./routes/auth-route.js');
const categoryRoute = require('./routes/category-route.js');
const productRoute = require('./routes/product-route.js');
const reportsRoute = require('./routes/report-route.js')
const cartRoute = require('./routes/cart-route.js');
const orderRoute = require('./routes/order-routs.js')
const faqRoute = require('./routes/faq-routes.js');
const userRoute = require('./routes/user-route.js')
const testimonialRoute = require('./routes/testimonial-route.js')
const helmet = require('helmet')
const corsMiddleware = require('./middlewares/cores-middleware.js')
//const mongo_sanitize = require('express-mongo-sanitize');
const rate_limit = require('express-rate-limit');
const sanitizeBody = require('./middlewares/sanitize-middleware.js');
const cors = require('cors')
//error handler
const AppError = require('./utils/app-error-utils.js');
const globalErrorHandler=require('./middlewares/error-handler-middleware.js');

dotenv.config();
const app = express();
app.use(corsMiddleware);
app.use(express.json());
app.use(sanitizeBody);

// Serve static files from uploads folder
app.use('/uploads', express.static('uploads'));



app.use(helmet());

const limiter = rate_limit({
    windowMS: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15*60*1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: 'Too many requests, please try again'
})

app.use(limiter)
const port = process.env.PORT;
app.use('/api/auth' , authRoute)
app.use('/api/category' , categoryRoute)
app.use('/api/product' , productRoute)
app.use('/api/cart' , cartRoute);
app.use('/api/order' , orderRoute)
app.use('/api/report' , reportsRoute)
app.use('/api/faq' , faqRoute)
app.use('/api/testimonial' , testimonialRoute)
app.use('/api/users',userRoute)
connectDB();

app.use((req,res,next)=>{
    next(new AppError(`Can't find ${req.originalUrl} on this server`))
})


app.use(globalErrorHandler)

app.listen(port , () => {
    console.log('server is on port: ' + port);
})