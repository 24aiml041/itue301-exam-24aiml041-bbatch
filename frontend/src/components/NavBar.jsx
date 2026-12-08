import {Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
export default function NavBar(){const {token,role,logout}=useAuth();const navigate=useNavigate();return <nav><Link className="brand" to="/">SwiftParcel</Link><div className="links">{token?<>{role==='customer'&&<><Link to="/book">Book parcel</Link><Link to="/my-parcels">My parcels</Link></>}{role==='agent'&&<Link to="/agent">Agent panel</Link>}<button onClick={()=>{logout();navigate('/');}}>Log out</button></>:<Link to="/">Sign in</Link>}</div></nav>;}
