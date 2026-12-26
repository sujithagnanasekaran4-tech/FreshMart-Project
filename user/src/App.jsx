import React, { useEffect, useMemo, useState } from 'react'
import { ShoppingBasket, LayoutDashboard, Package, ShoppingCart, UserRound, LogOut, Menu, X, Sun, Moon, Plus, Minus, Trash2, Search, User, ClipboardList, Users, Leaf, ChevronRight, Pencil, CheckCircle } from 'lucide-react'
import './styles.css'
import HeroSlider from './components/HeroSlider';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const ROLE = import.meta.env.VITE_APP_ROLE || 'user'
const blank = {name:'',category:'Fruits',price:'',unit:'1 kg',emoji:'🍎',stock:'',description:'',image_url:''}
const photo = {
 'Fresh Apples':'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=700&auto=format&fit=crop',
 'Apples':'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=700&auto=format&fit=crop',
 'Tomatoes':'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700&auto=format&fit=crop',
 'Bananas':'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=700&auto=format&fit=crop',
 'Oranges':'https://images.unsplash.com/photo-1547514701-42782101795e?w=700&auto=format&fit=crop',
 'Mangoes':'https://images.unsplash.com/photo-1553279768-865429fa0078?w=700&auto=format&fit=crop',
 'Grapes':'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=700&auto=format&fit=crop',
 'Strawberries':'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=700&auto=format&fit=crop',
 'Carrots':'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=700&auto=format&fit=crop',
 'Broccoli':'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=700&auto=format&fit=crop',
 'Potatoes':'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=700&auto=format&fit=crop',
 'Farm Milk':'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',
 'Brown Bread':'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop',
 'Cheese':'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=700&auto=format&fit=crop',
 'Rice':'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop',
 'Orange Juice':'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=700&auto=format&fit=crop'
}
const categoryPhoto = {
 Fruits:'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=700&auto=format&fit=crop',
 Vegetables:'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop',
 Dairy:'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop',
 Bakery:'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop',
 Beverages:'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=700&auto=format&fit=crop',
 Staples:'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop'
}
const imgFor = p => p.image_url || photo[p.name] || ''
async function request(path, options={}, token='') {
  let res
  try { res = await fetch(`${API}${path}`, { ...options, headers:{'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`} : {}), ...(options.headers||{})} }) }
  catch { throw new Error('Backend connect ஆகவில்லை. Backend terminal-ல் uvicorn ஓடுகிறதா என்று பார்க்கவும்.') }
  const data = await res.json().catch(()=>({detail:'Server response புரியவில்லை'}))
  if (!res.ok) throw new Error(data.detail || 'Request failed')
  return data
}
function ProductPhoto({product}) { const src=imgFor(product); return src ? <img className="fresh-photo" src={src} alt={product.name} onError={e=>{e.currentTarget.style.display='none'}}/> : <span className="product-fallback" aria-label={product.name}>{product.emoji||'🛒'}</span> }
export default function App() {
 const [token,setToken]=useState(()=>sessionStorage.getItem(`fm-${ROLE}-token`)||'')
 const [account,setAccount]=useState(null), [products,setProducts]=useState([]), [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem('fm-cart')||'[]'))
 const [orders,setOrders]=useState([]), [customers,setCustomers]=useState([])
 const [page,setPage]=useState(ROLE==='admin'?'dashboard':'home'), [dark,setDark]=useState(false), [menu,setMenu]=useState(false)
 const [mode,setMode]=useState('login'), [recoveryStep,setRecoveryStep]=useState('email'), [recoveryOtp,setRecoveryOtp]=useState(''), [resetToken,setResetToken]=useState(''), [newPassword,setNewPassword]=useState(''), [confirmPassword,setConfirmPassword]=useState(''), [email,setEmail]=useState(ROLE==='admin'?'admin@freshmart.demo':'user@freshmart.demo'), [password,setPassword]=useState(ROLE==='admin'?'Admin@12345':'User@12345'), [name,setName]=useState(''), [adminKey,setAdminKey]=useState('FreshMartAdmin2026')
 const [busy,setBusy]=useState(false), [error,setError]=useState(''), [notice,setNotice]=useState(''), [query,setQuery]=useState(''), [category,setCategory]=useState('All')
 const [form,setForm]=useState(blank), [editing,setEditing]=useState(null), [showForm,setShowForm]=useState(false)
 const notify=m=>{setNotice(m);setTimeout(()=>setNotice(''),2800)}
 const loadProducts=async()=>setProducts(await request('/api/products'))
 const loadOrders=async()=>setOrders(await request('/api/orders',{},token))
 const loadCustomers=async()=>setCustomers(await request('/api/admin/customers',{},token))
 const [heroIndex, setHeroIndex] = useState(0);

useEffect(() => {
  const timer = setInterval(() => {
    setHeroIndex((prev) => (prev + 1) % 3);
  }, 4000);

  return () => clearInterval(timer);
}, []);
 useEffect(()=>{localStorage.setItem('fm-cart',JSON.stringify(cart))},[cart])
 useEffect(()=>{if(!token||ROLE!=='admin')return;const timer=setInterval(()=>{loadOrders().catch(()=>{})},10000);return ()=>clearInterval(timer)},[token])

 useEffect(()=>{if(!token)return; (async()=>{try{const me=await request('/api/auth/me',{},token);if(me.role!==ROLE)throw new Error(`இந்த portal ${ROLE} account-க்கு மட்டும்.`);setAccount(me);await loadProducts();if(ROLE==='admin'){await loadOrders();await loadCustomers()}else{await loadOrders()}}catch(e){setError(e.message);sessionStorage.removeItem(`fm-${ROLE}-token`);setToken('');setAccount(null)}})()},[token])
 const auth=async e=>{e.preventDefault();setBusy(true);setError('');try{const body=mode==='register'?{name,email,password,role:ROLE,...(ROLE==='admin'?{admin_key:adminKey}:{})}:{email,password,role:ROLE};const data=await request(mode==='register'?'/api/auth/register':'/api/auth/login',{method:'POST',body:JSON.stringify(body)});sessionStorage.setItem(`fm-${ROLE}-token`,data.access_token);setToken(data.access_token);setAccount(data.user);setCart([]);notify('Welcome to FreshMart')}catch(e){setError(e.message)}finally{setBusy(false)}}
 const sendResetOtp=async e=>{e.preventDefault();setBusy(true);setError('');try{await request('/api/auth/forgot-password',{method:'POST',body:JSON.stringify({email,role:ROLE})});setRecoveryStep('otp');setNotice('If this account exists, an OTP has been sent to its email.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 const verifyResetOtp=async e=>{e.preventDefault();setBusy(true);setError('');try{const data=await request('/api/auth/verify-otp',{method:'POST',body:JSON.stringify({email,role:ROLE,otp:recoveryOtp})});setResetToken(data.reset_token);setRecoveryStep('password')}catch(e){setError(e.message)}finally{setBusy(false)}}
 const saveNewPassword=async e=>{e.preventDefault();setError('');if(newPassword!==confirmPassword){setError('Passwords do not match');return}if(newPassword.length<8){setError('Password must contain at least 8 characters');return}setBusy(true);try{await request('/api/auth/reset-password',{method:'POST',body:JSON.stringify({email,role:ROLE,reset_token:resetToken,new_password:newPassword})});setMode('login');setRecoveryStep('email');setRecoveryOtp('');setResetToken('');setNewPassword('');setConfirmPassword('');setPassword('');setNotice('Password changed successfully. Please login.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 const openForgot=()=>{setMode('forgot');setRecoveryStep('email');setRecoveryOtp('');setResetToken('');setError('');setNotice('')}
 const startRegister=async()=>{if(!window.confirm('Log out and open the registration page?'))return;try{await request('/api/auth/logout',{method:'POST'},token)}catch{}sessionStorage.removeItem(`fm-${ROLE}-token`);setToken('');setAccount(null);setMode('register');setError('')}
 const logout=async()=>{if(!window.confirm('Do you want to log out?'))return;try{await request('/api/auth/logout',{method:'POST'},token)}catch{}sessionStorage.removeItem(`fm-${ROLE}-token`);setToken('');setAccount(null);setCart([]);setPage(ROLE==='admin'?'dashboard':'home')}
 const add=p=>{setCart(old=>{const found=old.find(x=>x.id===p.id);if(found)return old.map(x=>x.id===p.id?{...x,qty:Math.min(x.qty+1,p.stock)}:x);return [...old,{...p,qty:1}]});notify(`${p.name} added to cart`)}
 const change=(id,delta)=>setCart(old=>old.map(x=>x.id===id?{...x,qty:Math.max(0,Math.min(x.qty+delta,products.find(p=>p.id===id)?.stock??99))}:x).filter(x=>x.qty>0))
 const total=cart.reduce((s,x)=>s+x.price*x.qty,0), cartCount=cart.reduce((s,x)=>s+x.qty,0)
 const checkout=async()=>{if(!cart.length)return;setBusy(true);try{await request('/api/orders',{method:'POST',body:JSON.stringify({items:cart.map(x=>({product_id:x.id,quantity:x.qty}))})},token);setCart([]);await loadProducts();await loadOrders();setPage('orders');notify('Order placed successfully!')}catch(e){setError(e.message)}finally{setBusy(false)}}
 const saveProduct=async e=>{e.preventDefault();setBusy(true);try{const payload={...form,price:Number(form.price),stock:Number(form.stock)};await request(editing?`/api/products/${editing}`:'/api/products',{method:editing?'PUT':'POST',body:JSON.stringify(payload)},token);await loadProducts();setShowForm(false);setEditing(null);setForm(blank);notify(editing?'Product updated':'Product added')}catch(e){setError(e.message)}finally{setBusy(false)}}
 const removeProduct=async id=>{if(!confirm('Delete this product?'))return;try{await request(`/api/products/${id}`,{method:'DELETE'},token);await loadProducts();notify('Product deleted')}catch(e){setError(e.message)}}
 const updateStatus=async(id,status)=>{try{await request(`/api/orders/${id}/status?status=${encodeURIComponent(status)}`,{method:'PUT'},token);await loadOrders();notify('Order status updated')}catch(e){setError(e.message)}}
 const shown=useMemo(()=>products.filter(p=>(category==='All'||p.category===category)&&p.name.toLowerCase().includes(query.toLowerCase())),[products,category,query])
 const categories=['All',...new Set(products.map(p=>p.category))]
 const userNav=[['home','Home',ShoppingBasket],['cart','My Cart',ShoppingCart],['orders','My Orders',ClipboardList],['profile','My Profile',UserRound]]
 const adminNav=[['dashboard','Dashboard',LayoutDashboard],['products','Products',Package],['orders','Orders',ShoppingCart],['customers','Customers',Users],['profile','My Profile',UserRound]]
 if(!account)return <div className={dark?'app dark':'app'}><div className="login-page"><div className="login-top"><div className="brand"><div className="brand-mark"><Leaf/></div><span>Fresh<span className="brand-green">Mart</span></span><span className="role-tag">{ROLE.toUpperCase()} PORTAL</span></div><button className="theme-btn" onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>} Theme</button></div><div className="login-content"><div className="login-visual"><span className="eyebrow">FRESH FOOD · HAPPY LIFE</span><h1>Fresh groceries,<br/><span>delivered with care.</span></h1><p>{ROLE==='admin'?'Manage your store, inventory and customer orders from one place.':'Shop fresh fruits, vegetables and everyday essentials with confidence.'}</p><div className="login-illustration">🛒<i>🍎</i><i>🥦</i><i>🥕</i><i>🍇</i></div><div className="login-points"><span>✓ Fresh products</span><span>✓ Easy ordering</span><span>✓ Secure account</span></div></div><div className="login-card"><div className="login-card-icon"><ShoppingBasket/></div><span className="eyebrow">{mode==='forgot'?'ACCOUNT RECOVERY':mode==='login'?'WELCOME BACK':'JOIN FRESHMART'}</span><h2>{mode==='forgot'?(recoveryStep==='email'?'Forgot Password':recoveryStep==='otp'?'Verify OTP':'Create New Password'):mode==='login'?'Login to your account':'Create account'}</h2><p>{ROLE==='admin'?'Administrator access':'Your groceries, all in one place.'}</p>
 {mode==='forgot'?(recoveryStep==='email'?<form onSubmit={sendResetOtp}><label>Registered email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required/>{error&&<div className="login-error">{error}</div>}<button className="primary full login-submit" disabled={busy}>{busy?'Sending OTP...':'Send OTP'}</button></form>:recoveryStep==='otp'?<form onSubmit={verifyResetOtp}><label>6-digit OTP</label><input value={recoveryOtp} onChange={e=>setRecoveryOtp(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" maxLength="6" pattern="[0-9]{6}" placeholder="Enter email OTP" required/>{error&&<div className="login-error">{error}</div>}<button className="primary full login-submit" disabled={busy}>{busy?'Verifying...':'Verify OTP'}</button></form>:<form onSubmit={saveNewPassword}><label>New password</label><input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} minLength="8" required/><label>Confirm new password</label><input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} minLength="8" required/>{error&&<div className="login-error">{error}</div>}<button className="primary full login-submit" disabled={busy}>{busy?'Updating...':'Reset Password'}</button></form>):<form onSubmit={auth}>{mode==='register'&&<><label>Full name</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required/>{ROLE==='admin'&&<><label>Admin invite key</label><input type="password" value={adminKey} onChange={e=>setAdminKey(e.target.value)} required/></>}</>}<label>Email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength="8" required/>{error&&<div className="login-error">{error}</div>}{mode==='login'&&<button type="button" className="text-btn" onClick={openForgot}>Forgot Password?</button>}<button className="primary full login-submit" disabled={busy}>{busy?'Please wait...':mode==='login'?'Login':'Register'}</button><button type="button" className="secondary full" onClick={()=>{setMode(mode==='login'?'register':'login');setError('')}}>{mode==='login'?'New here? Create an account':'Already registered? Login'}</button><small>Demo credentials are provided in the project README.</small></form>}{mode==='forgot'&&<button type="button" className="secondary full" onClick={()=>{setMode('login');setRecoveryStep('email');setError('');setNotice('')}}>Back to Login</button>}{notice&&<div className="login-notice">{notice}</div>}</div></div><footer className="login-footer">© 2026 FreshMart · Fresh choices, every day</footer></div></div>
 return <div className={dark?'app dark':'app'}><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><div className="brand"><div className="brand-mark"><Leaf/></div><span>Fresh<span className="brand-green">Mart</span></span></div><div className="top-actions"><button className="theme-btn" onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}<span>Theme</span></button><button className="profile-chip" onClick={()=>setPage('profile')}><span className="avatar">{account.name?.[0]?.toUpperCase()}</span><span className="profile-name">{account.name}</span></button><button className="mini-btn" onClick={()=>{setPage(ROLE==='admin'?'orders':'cart');if(ROLE==='admin')loadOrders()}} title={ROLE==='admin'?'Customer orders':'My cart'}><ShoppingCart size={20}/><b className="cart-badge">{ROLE==='admin'?orders.length:cartCount}</b></button><button className="mini-btn register-nav" onClick={startRegister} title="Register">Register</button></div></header><div className="layout">{menu&&<div className="scrim" onClick={()=>setMenu(false)}/>}<aside className={`sidebar ${menu?'show':''}`}><div className="side-brand"><Leaf size={27}/><b>FreshMart</b><small>{ROLE==='admin'?'Admin':'Customer'}</small></div><div className="side-label">MENU</div><div className="side-nav">{(ROLE==='admin'?adminNav:userNav).map(([id,label,Icon])=><button key={id} className={`nav-item ${page===id?'active':''}`} onClick={()=>{setPage(id);setMenu(false);setError('');if(id==='orders')loadOrders();if(id==='customers'&&ROLE==='admin')loadCustomers()}}><Icon/><span>{label}</span>{id==='cart'&&cartCount>0&&<b className="side-count">{cartCount}</b>}</button>)}</div><div className="side-bottom"><button className="nav-item logout" onClick={logout}><LogOut/><span>Logout</span></button></div></aside><main className="main-content">
 {ROLE==='user'&&page==='home'&&<div className="page"> <div className="shop-banner hero-slider">
 <div className="hero-copy">
    <span className="eyebrow">
      {heroIndex === 0 ? "FRESH DAILY" :
       heroIndex === 1 ? "HEALTHY LIFESTYLE" :
       "YOUR DAILY ESSENTIALS"}
    </span>

    <h1>
      {heroIndex === 0 ? <>Fresh groceries,<br/><span>delivered with care.</span></> :
       heroIndex === 1 ? <>Healthy fruits,<br/><span>healthy life.</span></> :
       <>Everything you need,<br/><span>in one place.</span></>}
    </h1>

    <p>
      {heroIndex === 0 ? "Shop fresh. Live healthy." :
       heroIndex === 1 ? "Enjoy fresh fruits and dairy products." :
       "Quality products at affordable prices."}
    </p>

    <button className="primary"
      onClick={() => document.getElementById('fresh-products')?.scrollIntoView({behavior:'smooth'})}>
      Shop Now <ChevronRight size={17}/>
    </button>
  </div>

  <div className="banner-art">
    <img
      src={
        heroIndex === 0
        ? "https://images.unsplash.com/photo-1542838132-92c53300491e?w=700"
        : heroIndex === 1
        ? "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=700"
        : "https://images.unsplash.com/photo-1543168256-418811576931?w=700"
      }
      alt="FreshMart advertisement"
    />
  </div>

  <div className="hero-dots">
    {[0,1,2].map((i) => (
      <button
        key={i}
        className={heroIndex === i ? "active" : ""}
        onClick={() => setHeroIndex(i)}
      />
    ))}
  </div>

  <div className="banner-art"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=700&auto=format&fit=crop" alt="Fresh vegetables"/></div></div><div className="section-title"><div><h2>Shop by Category</h2><p>Choose your daily essentials</p></div><button className="text-btn" onClick={()=>setCategory('All')}>View all →</button></div><div className="category-row">{categories.map(c=><button key={c} className={`category ${category===c?'active':''}`} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="shop-toolbar" id="fresh-products"><div><h2>Fresh picks for you</h2><p>Quality products, fair prices</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products..."/></div></div><div className="product-grid">{shown.map(p=><article className="product-card" key={p.id}><div className="product-art"><ProductPhoto product={p}/><small>{p.category}</small></div><div className="product-info"><h3>{p.name}</h3><p>{p.description||'Fresh quality product.'}</p><div className="product-buy"><div><strong>₹{p.price}</strong><small> / {p.unit}</small></div><button className="add-btn" onClick={()=>add(p)} disabled={p.stock<=0}><Plus size={15}/> Add</button></div><div className="stock-text">{p.stock>0?`${p.stock} in stock`:'Out of stock'}</div></div></article>)}</div>{!shown.length&&<div className="empty">No products found.</div>}</div>}
 {ROLE==='user'&&page==='cart'&&<div className="page"><div className="page-heading"><div><span className="eyebrow">YOUR BASKET</span><h1>My Cart</h1><p>Review your items before checkout.</p></div></div>{!cart.length?<div className="empty-cart"><div>🛒</div><h2>Your cart is empty</h2><p>Add some fresh products from Home.</p><button className="primary" onClick={()=>setPage('home')}>Continue shopping</button></div>:<div className="cart-layout"><section className="panel cart-panel">{cart.map(p=><div className="cart-line" key={p.id}><div className="cart-emoji"><ProductPhoto product={p}/></div><div className="cart-desc"><b>{p.name}</b><span>₹{p.price} / {p.unit}</span></div><div className="qty-control"><button onClick={()=>change(p.id,-1)}><Minus size={14}/></button><b>{p.qty}</b><button onClick={()=>change(p.id,1)} disabled={p.qty>=p.stock}><Plus size={14}/></button></div><b className="line-total">₹{p.price*p.qty}</b><button className="icon-btn remove-btn" onClick={()=>setCart(c=>c.filter(x=>x.id!==p.id))}><Trash2 size={17}/></button></div>)}</section><aside className="panel summary"><h2>Order summary</h2><div><span>Subtotal</span><b>₹{total}</b></div><div><span>Delivery</span><b className="free">FREE</b></div><div className="summary-total"><span>Total amount</span><strong>₹{total}</strong></div><button className="primary full" disabled={busy} onClick={checkout}>{busy?'Placing order...':'Proceed to Checkout →'}</button></aside></div>}</div>}
 {ROLE==='user'&&page==='orders'&&<div className="page"><div className="page-heading"><div><span className="eyebrow">ORDER HISTORY</span><h1>My Orders</h1><p>Track your FreshMart deliveries.</p></div></div>{!orders.length?<div className="empty-cart"><div>📦</div><h2>No orders yet</h2><p>Your placed orders will appear here.</p></div>:<section className="panel"><div className="table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><b>FM-{String(o.id).padStart(4,'0')}</b></td><td>{new Date(o.created_at).toLocaleDateString()}</td><td>{o.items?.map(i=>`${i.product_name} × ${i.quantity}`).join(', ')}</td><td><b>₹{o.total}</b></td><td><span className={`status-pill ${o.status.toLowerCase().replaceAll(' ','-')}`}>{o.status}</span></td></tr>)}</tbody></table></div></section>}</div>}
 {page==='profile'&&<div className="page"><div className="page-heading"><div><span className="eyebrow">ACCOUNT</span><h1>My Profile</h1><p>Your registered account information.</p></div></div><section className="panel profile-panel"><div className="big-avatar">{account.name?.[0]?.toUpperCase()}</div><h2>{account.name}</h2><span className="role-tag">{account.role}</span><div className="profile-detail"><UserRound/><span><small>Full name</small><b>{account.name}</b></span></div><div className="profile-detail"><User/><span><small>Email address</small><b>{account.email}</b></span></div><div className="profile-detail"><ClipboardList/><span><small>Account type</small><b>{account.role==='admin'?'Administrator':'Customer'}</b></span></div><button className="secondary logout-profile" onClick={logout}><LogOut size={17}/> Logout</button></section></div>}
 {ROLE==='admin'&&page==='dashboard'&&<div className="page"><div className="page-heading"><div><span className="eyebrow">STORE OVERVIEW</span><h1>Admin Dashboard</h1><p>Live overview of your FreshMart store.</p></div></div><div className="stats-grid"><div className="stat-card"><div className="stat-icon green"><Package/></div><span>Total Products</span><strong>{products.length}</strong></div><div className="stat-card"><div className="stat-icon blue"><ShoppingCart/></div><span>Total Orders</span><strong>{orders.length}</strong></div><div className="stat-card"><div className="stat-icon orange"><Users/></div><span>Total Customers</span><strong>{customers.length}</strong></div><div className="stat-card"><div className="stat-icon green"><Leaf/></div><span>Total Stock</span><strong>{products.reduce((s,p)=>s+Number(p.stock),0)}</strong></div></div><section className="panel"><div className="section-title"><div><h2>Recent Orders</h2><p>Latest customer orders</p></div><button className="text-btn" onClick={()=>setPage('orders')}>View all →</button></div><div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead><tbody>{orders.slice(0,6).map(o=><tr key={o.id}><td>FM-{o.id}</td><td>{o.customer_name||'Customer'}</td><td>₹{o.total}</td><td><span className="status-pill">{o.status}</span></td></tr>)}</tbody></table>{!orders.length&&<div className="empty">No orders received yet.</div>}</div></section></div>}
 {ROLE==='admin'&&page==='products'&&<div className="page"><div className="page-heading"><div><span className="eyebrow">INVENTORY MANAGEMENT</span><h1>Products & Stock</h1><p>Update prices, stock quantities and product details.</p></div><button className="primary" onClick={()=>{setForm(blank);setEditing(null);setShowForm(true)}}><Plus size={17}/> Add product</button></div><section className="panel"><div className="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td><span className="table-product"><span className="product-emoji small-emoji">{p.image_url?<img src={p.image_url} alt=""/>:p.emoji}</span><b>{p.name}</b></span></td><td>{p.category}</td><td>₹{p.price} / {p.unit}</td><td><span className="stock-pill">{p.stock} units</span></td><td><div className="actions"><button className="mini-btn" onClick={()=>{setForm({...p});setEditing(p.id);setShowForm(true)}}><Pencil size={15}/></button><button className="mini-btn danger" onClick={()=>removeProduct(p.id)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div></section>{showForm&&<div className="modal-backdrop"><div className="form-modal"><div className="modal-head"><div><h2>{editing?'Edit product':'Add product'}</h2><p>Save changes to store inventory.</p></div><button className="icon-btn" onClick={()=>setShowForm(false)}><X/></button></div><form className="product-form" onSubmit={saveProduct}><label>Product name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/><div className="form-grid"><div><label>Category</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Fruits','Vegetables','Dairy','Bakery','Beverages','Staples','Snacks','Other'].map(x=><option key={x}>{x}</option>)}</select></div><div><label>Emoji</label><input value={form.emoji} onChange={e=>setForm({...form,emoji:e.target.value})}/></div><div><label>Price (₹)</label><input type="number" min="1" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required/></div><div><label>Unit</label><input value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} required/></div><div><label>Stock quantity</label><input type="number" min="0" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} required/></div></div><label>Product image URL</label><input type="url" value={form.image_url||''} onChange={e=>setForm({...form,image_url:e.target.value})} placeholder="Paste a direct image URL (https://...)"/><small className="field-hint">Add a product-specific image URL. This image will appear in the customer shop.</small><label>Description</label><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><button className="primary full" disabled={busy}>{busy?'Saving...':'Save product'}</button></form></div></div>}</div>}
 {ROLE==='admin'&&page==='orders'&&<div className="page"><div className="page-heading"><div><span className="eyebrow">FULFILMENT</span><h1>Customer Orders</h1><p>Update each order as it moves through delivery.</p></div></div><section className="panel"><div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Delivery status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>FM-{o.id}</td><td>{o.customer_name}<small>{o.email}</small></td><td>{o.items?.map(i=>`${i.product_name} × ${i.quantity}`).join(', ')}</td><td>₹{o.total}</td><td><select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}>{['Placed','Processing','Shipped','Out for delivery','Delivered','Cancelled'].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table>{!orders.length&&<div className="empty">No customer orders yet.</div>}</div></section></div>}
 {ROLE==='admin'&&page==='customers'&&<div className="page"><div className="page-heading"><div><span className="eyebrow">CUSTOMER DIRECTORY</span><h1>Customers</h1><p>Registered FreshMart customers.</p></div></div><section className="panel"><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th></tr></thead><tbody>{customers.map(c=><tr key={c.id}><td><b>{c.name}</b></td><td>{c.email}</td><td>{new Date(c.created_at).toLocaleDateString()}</td></tr>)}</tbody></table>{!customers.length&&<div className="empty">No customers registered yet.</div>}</div></section></div>}
 </main></div>{notice&&<div className="toast">{notice}</div>}{error&&account&&<div className="toast error-toast">{error}<button onClick={()=>setError('')}>×</button></div>}</div>
}
