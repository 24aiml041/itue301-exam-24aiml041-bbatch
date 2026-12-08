const router=require('express').Router();
const {randomUUID}=require('node:crypto');
const Parcel=require('../models/Parcel');
const Hub=require('../models/Hub');
const Customer=require('../models/Customer');
const events=require('../events/parcelEvents');
const wrap=require('./asyncRoute');
const authGuard=require('../middleware/authGuard');
const authorize=require('../middleware/authorize');
const validateParcel=require('../middleware/validateParcel');
const FLOW=['booked','in-transit','out-for-delivery','delivered'];
router.use(authGuard);
router.post('/',authorize('customer'),validateParcel,wrap(async(req,res)=>{
 const {originHubId,destinationCity,weightKg,serviceType='standard'}=req.body;
 const hub=await Hub.findById(originHubId);
 if(!hub||!hub.isOperational)return res.status(400).json({success:false,message:'Origin hub does not exist or is closed'});
 const customer=await Customer.findById(req.user.id).select('email');
 if(!customer)return res.status(401).json({success:false,message:'Customer no longer exists'});
 const charge=Math.round((50+20*weightKg)*(serviceType==='express'?1.5:1));
 const parcel=await Parcel.create({trackingId:'SP'+Date.now()+randomUUID().replace(/-/g,'').slice(0,12).toUpperCase(),customerId:req.user.id,originHubId,destinationCity,weightKg,serviceType,charge});
 events.emit('parcel-booked',{trackingId:parcel.trackingId,destinationCity:parcel.destinationCity,email:customer.email});
 res.status(201).json({success:true,parcel});
}));
router.get('/my',authorize('customer'),wrap(async(req,res)=>{
 const parcels=await Parcel.find({customerId:req.user.id}).sort({createdAt:-1}).populate('originHubId','name city');
 res.json({success:true,parcels});
}));
router.patch('/:id/cancel',authorize('customer'),wrap(async(req,res)=>{
 const current=await Parcel.findById(req.params.id);
 if(!current)return res.status(404).json({success:false,message:'Parcel not found'});
 if(String(current.customerId)!==req.user.id)return res.status(403).json({success:false,message:'You do not own this parcel'});
 if(current.status!=='booked')return res.status(400).json({success:false,message:'Only booked parcels can be cancelled'});
 const parcel=await Parcel.findOneAndUpdate({_id:current.id,status:'booked',customerId:req.user.id},{status:'cancelled'},{new:true,runValidators:true});
 if(!parcel)return res.status(409).json({success:false,message:'Parcel status changed; retry'});
 res.json({success:true,parcel});
}));
router.patch('/:id/status',authorize('agent'),wrap(async(req,res)=>{
 const current=await Parcel.findById(req.params.id);
 if(!current)return res.status(404).json({success:false,message:'Parcel not found'});
 const index=FLOW.indexOf(current.status), next=req.body?.status;
 if(index<0||index>=FLOW.length-1||next!==FLOW[index+1])return res.status(400).json({success:false,message:'Only the next delivery status is allowed'});
 const parcel=await Parcel.findOneAndUpdate({_id:current.id,status:current.status},{status:next},{new:true,runValidators:true});
 if(!parcel)return res.status(409).json({success:false,message:'Parcel status changed; retry'});
 res.json({success:true,parcel});
}));
module.exports=router;
