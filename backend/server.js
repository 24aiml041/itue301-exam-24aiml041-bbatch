require('dotenv').config();
const express=require('express');
const cors=require('cors');
const mongoose=require('mongoose');
require('./listeners/notificationListener');
const app=express();
app.use(require('./middleware/requestLogger'));
app.use(cors({origin:['http://localhost:5173','http://localhost:4173'],exposedHeaders:['X-Cache']}));
app.use(express.json());
app.get('/api/v1/health',(req,res)=>res.json({success:true,message:'SwiftParcel API ready',database:mongoose.connection.readyState===1?'connected':'disconnected'}));
app.use('/api/v1/auth',require('./routes/auth'));
app.use('/api/v1/hubs',require('./routes/hubs'));
app.use('/api/v1/parcels',require('./routes/parcels'));
app.use((req,res)=>res.status(404).json({success:false,message:'Route not found'}));
app.use(require('./middleware/errorHandler'));
async function start(){
 if(!process.env.MONGO_URI||!process.env.JWT_SECRET)throw new Error('MONGO_URI and JWT_SECRET required');
 await mongoose.connect(process.env.MONGO_URI);
 await Promise.all(['Customer','Hub','Parcel'].map(name=>require('./models/'+name).init()));
 console.log('MongoDB connected');
 app.listen(process.env.PORT||5000,()=>console.log('SwiftParcel API listening on port '+(process.env.PORT||5000)));
}
start().catch(error=>{console.error(error.message);process.exit(1);});
