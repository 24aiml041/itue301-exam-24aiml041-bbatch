const events=require('../events/parcelEvents');
events.on('parcel-booked',async({trackingId,destinationCity,email})=>{
 try{
  console.log(new Date().toISOString()+' [NOTIFY] start '+trackingId+' to '+destinationCity);
  await new Promise(resolve=>setTimeout(resolve,2000));
  console.log(new Date().toISOString()+' [NOTIFY] done '+trackingId+' (simulated notification for '+email+')');
 }catch(error){console.error('[NOTIFY] error',error.message);}
});
