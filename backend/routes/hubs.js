const router=require('express').Router();
const Hub=require('../models/Hub');
const cache=require('../cache/hubCache');
const wrap=require('./asyncRoute');
const authGuard=require('../middleware/authGuard');
const authorize=require('../middleware/authorize');
router.get('/',wrap(async(req,res)=>{
 const key='hubs:all';
 res.set('Cache-Control','no-store');
 const cached=cache.get(key);
 if(cached!==undefined){res.set('X-Cache','HIT');return res.json({success:true,hubs:cached});}
 const hubs=await Hub.find().sort({name:1}).lean();
 cache.set(key,hubs);
 res.set('X-Cache','MISS');
 res.json({success:true,hubs});
}));
router.patch('/:id',authGuard,authorize('agent'),wrap(async(req,res)=>{
 const current=await Hub.findById(req.params.id);
 if(!current)return res.status(404).json({success:false,message:'Hub not found'});
 const value=req.body?.isOperational;
 if(value!==undefined&&typeof value!=='boolean')return res.status(400).json({success:false,message:'isOperational must be Boolean'});
 const hub=await Hub.findByIdAndUpdate(current.id,{isOperational:value??!current.isOperational},{new:true,runValidators:true});
 cache.del('hubs:all');
 res.json({success:true,hub});
}));
module.exports=router;
