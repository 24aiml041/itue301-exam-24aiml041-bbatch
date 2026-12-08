const base=import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export async function api(path,{token,method='GET',body}={}){
 const response=await fetch(base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const data=await response.json();
 if(!response.ok){const error=new Error(data.message||'Request failed');error.status=response.status;throw error;}
 return data;
}
