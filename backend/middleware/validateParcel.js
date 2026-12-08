module.exports=(req,res,next)=>{
 const {destinationCity,weightKg,serviceType='standard',originHubId}=req.body||{};
 if(typeof destinationCity!=='string'||!destinationCity.trim()||typeof weightKg!=='number'||!Number.isFinite(weightKg)||weightKg<0.1||weightKg>30||!['standard','express'].includes(serviceType)||typeof originHubId!=='string'||!originHubId)
 return res.status(400).json({success:false,message:'Valid hub, destination, weight (0.1–30 kg) and service type required'});
 next();
};
