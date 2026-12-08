require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
app.use(cors({origin:['http://localhost:5173','http://localhost:4173']}));
app.use(express.json());
app.get('/api/v1/health',(req,res)=>res.json({success:true,message:'SwiftParcel API ready',database:mongoose.connection.readyState===1?'connected':'disconnected'}));
async function start(){ await mongoose.connect(process.env.MONGO_URI); console.log('MongoDB connected'); app.listen(process.env.PORT||5000,()=>console.log('SwiftParcel API listening on port '+(process.env.PORT||5000))); }
start().catch(error=>{console.error(error.message);process.exit(1);});
