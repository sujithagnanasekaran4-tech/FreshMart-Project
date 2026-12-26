import React, { useMemo, useState } from 'react'
import { Search, ShoppingCart, Plus } from 'lucide-react'
export default function UserShop({products,addToCart}) {
 const [query,setQuery]=useState(''),[category,setCategory]=useState('All')
 const categories=['All',...new Set(products.map(p=>p.category))]
 const shown=useMemo(()=>products.filter(p=>(category==='All'||p.category===category)&&p.name.toLowerCase().includes(query.toLowerCase())),[products,category,query])
 return <div className="page"><div className="shop-banner"><div><span className="eyebrow">YOUR DAILY GROCERY STORE</span><h1>Fresh groceries,<br/>delivered with care.</h1><p>Everything you need for a happy, healthy home.</p><span className="banner-tag">🥬 Fresh picks every day</span></div><div className="banner-art">🛍️<span>🍎</span><span>🥦</span><span>🥛</span></div></div>
 <div className="shop-toolbar"><div><h2>Explore products</h2><p>Find your everyday essentials</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products..."/></div></div>
 <div className="category-row">{categories.map(c=><button key={c} className={category===c?'category active':'category'} onClick={()=>setCategory(c)}>{c}</button>)}</div>
 <div className="product-grid">{shown.map(p=><article className="product-card" key={p.id}><div className="product-art"><span>{p.emoji}</span><small>{p.category}</small></div><div className="product-info"><h3>{p.name}</h3><p>{p.description||'Quality product for your home.'}</p><div className="product-buy"><div><strong>₹{p.price}</strong><small> / {p.unit}</small></div><button className="add-btn" onClick={()=>addToCart(p)} disabled={p.stock<=0}><Plus size={16}/> Add</button></div><div className="stock-text">{p.stock>0?`${p.stock} in stock`:'Out of stock'}</div></div></article>)}</div>
 {!shown.length&&<div className="empty">No products found. Try another search.</div>}
 </div>
}