import {createContext,useContext,useState} from 'react';
const AuthContext=createContext(null);
export function AuthProvider({children}){
 const [auth,setAuth]=useState({customer:null,token:null,role:null});
 function login(customer,token){setAuth({customer,token,role:customer.role});}
 function logout(){setAuth({customer:null,token:null,role:null});}
 return <AuthContext.Provider value={{...auth,login,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
