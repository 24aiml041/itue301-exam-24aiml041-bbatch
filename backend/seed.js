require('dotenv').config();
const mongoose=require('mongoose');
const Hub=require('./models/Hub');
const Customer=require('./models/Customer');
const bcrypt=require('bcrypt');
async function seed(){
 await mongoose.connect(process.env.MONGO_URI);
 try{
 for(const hub of [{name:'Anand Central',city:'Anand',pincode:'388001',isOperational:true},{name:'Vadodara East',city:'Vadodara',pincode:'390019',isOperational:true},{name:'Bharuch South',city:'Bharuch',pincode:'392001',isOperational:false}]){
 await Hub.updateOne({name:hub.name},{$setOnInsert:hub},{upsert:true,runValidators:true});
 }
 const password=process.env.DEMO_PASSWORD;
 if(password){
 for(const user of [{name:'Demo Customer',email:'customer@swiftparcel.test',role:'customer'},{name:'Demo Agent',email:'agent@swiftparcel.test',role:'agent'}]){
 await Customer.updateOne({email:user.email},{$setOnInsert:{...user,password:await bcrypt.hash(password,10)}},{upsert:true,runValidators:true});
 }
 console.log('Demo accounts seeded; password from DEMO_PASSWORD');
 }
 console.log('Three hubs seeded (one initially closed)');
 }finally{await mongoose.disconnect();}
}
seed().catch(e=>{console.error(e.message);process.exitCode=1;});
