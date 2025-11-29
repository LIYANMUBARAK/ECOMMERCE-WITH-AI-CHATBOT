const mongoose = require("mongoose")
require('dotenv').config()
mongoose.set('strictQuery', false);
mongoose.connect(process.env.MONGODB_ATLAS)

const chatbotRoutes = require('./routes/chatbotRoutes');




const express = require("express")
const app = express()



//for user routes
const userRoute = require('./routes/userRoute')
app.use('/', userRoute);

//for admin routes
const adminRoute = require('./routes/adminRoute');
app.use('/admin', adminRoute)

// Chatbot routes
app.use('/chatbot', chatbotRoutes);


const path = require("path");
app.use(express.static(path.join(__dirname, 'public')))

app.listen(3000, function () {
    console.log("Server is running...")
})