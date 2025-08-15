const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/connectDB.js');
const authRoute = require('./routes/auth-route.js');
const categoryRoute = require('./routes/category-route.js');
dotenv.config();
const app = express();
app.use(express.json());

const port = process.env.PORT;
app.use('/api/auth' , authRoute)
app.use('/api/category' , categoryRoute)
connectDB();
app.listen(port , () => {
    console.log('server is on port: ' + port);
})