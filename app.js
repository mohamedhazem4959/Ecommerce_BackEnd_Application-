const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/connectDB.js');
const authRoute = require('./routes/auth-route.js');
dotenv.config();
const app = express();
app.use(express.json());

const port = process.env.PORT;
app.use('/api/store' , authRoute)
connectDB();
app.listen(port , () => {
    console.log('server is on port: ' + port);
})