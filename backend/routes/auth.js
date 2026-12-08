const router=require('express').Router();
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const Customer=require('../models/Customer');
const wrap=require('./asyncRoute');
const safe=c=>({id:c.id,name:c.name,email:c.email,phone:c.phone,role:c.role});
router.post('/register',wrap(async(req,res)=>{
 const {name,email,password,phone}=req.body||{};
 if(typeof name!=='string'||!name.trim()||typeof email!=='string'||typeof password!=='string'||password.length<6||Buffer.byteLength(password)>72)return res.status(400).json({success:false,message:'Name, email and password (6–72 bytes) required'});
 const customer=await Customer.create({name,email,password:await bcrypt.hash(password,10),phone,role:'customer'});
 res.status(201).json({success:true,customer:safe(customer)});
}));
router.post('/login',wrap(async(req,res)=>{
 const {email,password}=req.body||{};
 if(typeof email!=='string'||typeof password!=='string')return res.status(400).json({success:false,message:'Email and password required'});
 const customer=await Customer.findOne({email:email.trim().toLowerCase()}).select('+password');
 if(!customer||!await bcrypt.compare(password,customer.password))return res.status(401).json({success:false,message:'Invalid email or password'});
 const token=jwt.sign({id:customer.id,role:customer.role},process.env.JWT_SECRET,{expiresIn:'1h',algorithm:'HS256'});
 res.json({success:true,customer:safe(customer),token});
}));
module.exports=router;
