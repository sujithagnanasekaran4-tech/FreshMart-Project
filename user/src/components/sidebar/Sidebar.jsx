import React from 'react';
import { LayoutDashboard, Package, ShoppingBasket, ShoppingCart, LogOut } from 'lucide-react';
export default function Sidebar({role,page,setPage,onLogout,open,setOpen}) {
 const items = role==='admin' ? [['dashboard','Dashboard',LayoutDashboard],['products','Products',Package],['orders','Orders',ShoppingCart],['customers','Customers',Package]] : [['shop','Shop',ShoppingBasket],['cart','My Cart',ShoppingCart],['orders','My Orders',Package]];
 return <><aside className={`sidebar ${open?'show':''}`}><div className="side-label">{role.toUpperCase()} MENU</div><div className="side-nav">{items.map(([id,label,Icon])=><button key={id} className={`nav-item ${page===id?'active':''}`} onClick={()=>{setPage(id);setOpen(false)}}><Icon/><span>{label}</span></button>)}</div><div className="side-bottom"><button className="nav-item logout" onClick={onLogout}><LogOut/><span>Logout</span></button></div></aside></>;
}
