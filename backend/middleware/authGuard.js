const jwt=require('jsonwebtoken');
module.exports=(req,res,next)=>{
 const match=(req.get('Authorization')||'').match(/^Bearer (\S+)$/i);
 if(!match)return res.status(401).json({success:false,message:'Bearer token required'});
 try{const decoded=jwt.verify(match[1],process.env.JWT_SECRET,{algorithms:['HS256']});req.user={id:decoded.id,role:decoded.role};next();}
 catch(e){res.status(401).json({success:false,message:'Invalid or expired token'});}
};
