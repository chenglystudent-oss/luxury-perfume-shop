import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link,Navigate,useNavigate} from 'react-router-dom';
import axios from 'axios';
import seed from '../../server/products.js';
import './index.css';

const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'/api'});
api.interceptors.request.use(c=>{const t=localStorage.getItem('token');if(t)c.headers.Authorization=`Bearer ${t}`;return c});
const msg=e=>e.response?.data?.message||'Cannot reach the server.';
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};

const Bottle=({color,className='h-32'})=>(<svg viewBox="0 0 80 110" className={className} aria-hidden="true"><rect x="28" y="4" width="24" height="22" rx="3" fill="#3b2a35"/><rect x="33" y="26" width="14" height="10" fill="#c7a564"/><rect x="10" y="36" width="60" height="70" rx="12" fill={color} opacity=".85"/><rect x="16" y="42" width="7" height="56" rx="3" fill="#fff" opacity=".35"/><rect x="24" y="60" width="32" height="22" fill="#fff9"/></svg>);

const Banner=({title,color,children,image,className=''})=>(<section className="wrap my-8"><div className={`flex items-center justify-between gap-4 rounded-lg p-6 md:p-12 ${image?'banner-image':'bg-gradient-to-r from-blush to-mauve'} ${className}`}><div className={image?'rounded-lg bg-white/70 p-4':''}><h2 className="max-w-sm font-serif text-2xl md:text-4xl">{title}</h2><p className="my-3 max-w-xs text-sm">Perfumes for women, men and everyone, made to last from morning to night.</p>{children}</div>{!image&&<Bottle color={color} className="h-40 md:h-64"/>}</div></section>);

function Home({products,add,demo}){
  const [cat,setCat]=useState('all');
  const [showChanel,setShowChanel]=useState(false);
  const [showLouisVuitton,setShowLouisVuitton]=useState(false);
  const pick=c=>{setCat(c);document.getElementById('shop').scrollIntoView()};
  useEffect(()=>{
    if(!showChanel&&!showLouisVuitton)return;
    const closeOnEscape=e=>{if(e.key==='Escape'){setShowChanel(false);setShowLouisVuitton(false)}};
    window.addEventListener('keydown',closeOnEscape);
    return ()=>window.removeEventListener('keydown',closeOnEscape);
  },[showChanel,showLouisVuitton]);
  return (<>
    <Banner title="Discover your signature scent" color="#d98a9a" image="/images/site-background.png" className="hero-image"><a href="#shop" className="btn inline-block">Shop now</a></Banner>
    <div className="bg-blush py-5"><div className="wrap grid grid-cols-3 text-center text-sm"><p>Premium quality</p><p>Long lasting</p><p>Secure packaging</p></div></div>
    <h2 className="title">Shop by category</h2>
    <div className="wrap grid gap-4 sm:grid-cols-3">{[['women','For women'],['men','For men'],['unisex','Unisex']].map(([c,l])=>(<button key={c} onClick={()=>pick(c)} className="min-h-28 rounded-2xl border border-rose-200 bg-gradient-to-br from-pink-200 via-white to-rose-100 px-5 py-6 text-center font-serif text-2xl font-semibold tracking-wide text-plum shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-lg md:min-h-36 md:text-3xl">{l}</button>))}</div>
    <div className="wrap my-8 grid gap-3 sm:grid-cols-2"><button type="button" onClick={()=>setShowChanel(true)} className="w-full rounded-2xl border border-rose-200 bg-gradient-to-br from-pink-200 via-white to-rose-100 p-6 text-left shadow-md transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-plum"><span className="block font-serif text-2xl text-plum">Chanel</span><span className="mt-1 block text-sm">Explore the Chanel perfume collection</span><span className="mt-3 inline-block rounded bg-plum px-4 py-2 text-sm text-white">View perfumes</span></button><button type="button" onClick={()=>setShowLouisVuitton(true)} className="w-full rounded-2xl border border-rose-200 bg-gradient-to-br from-pink-200 via-white to-rose-100 p-6 text-left shadow-md transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-plum"><span className="block font-serif text-2xl text-plum">Louis Vuitton</span><span className="mt-1 block text-sm">Explore the Louis Vuitton perfume collection</span><span className="mt-3 inline-block rounded bg-plum px-4 py-2 text-sm text-white">View perfumes</span></button></div>
    {showChanel&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={()=>setShowChanel(false)}><section role="dialog" aria-modal="true" aria-labelledby="chanel-title" onClick={e=>e.stopPropagation()} className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-lg bg-white p-5 shadow-xl"><div className="mb-5 flex items-center justify-between"><div><h2 id="chanel-title" className="font-serif text-2xl text-plum">Chanel perfumes</h2><p className="mt-1 text-sm text-gray-600">Explore the complete collection.</p></div><button type="button" aria-label="Close Chanel collection" onClick={()=>setShowChanel(false)} className="rounded px-3 py-1 text-2xl leading-none hover:bg-blush">&times;</button></div><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{products.filter(p=>p.brand?.toLowerCase()==='chanel').map(p=>(<div key={p._id||p.name} className="rounded-lg border border-blush bg-gradient-to-br from-pink-100 via-white to-rose-100 p-3"><div className="flex h-48 justify-center overflow-hidden rounded bg-blush/60">{p.image?<img src={p.image} alt={p.name} className="h-full w-full object-cover"/>:<Bottle color={p.color}/>}</div><h3 className="mt-2 text-sm">{p.name}</h3><p className="font-semibold">${p.price}</p><button disabled={demo} onClick={()=>add(p)} className="btn mt-2 w-full bg-black bg-none text-white hover:bg-zinc-900 disabled:opacity-50">Add to cart</button></div>))}</div>{products.filter(p=>p.brand?.toLowerCase()==='chanel').length===0&&<p className="py-8 text-center text-gray-600">No Chanel perfumes are available yet.</p>}</section></div>}
    {showLouisVuitton&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={()=>setShowLouisVuitton(false)}><section role="dialog" aria-modal="true" aria-labelledby="louis-vuitton-title" onClick={e=>e.stopPropagation()} className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-lg bg-white p-5 shadow-xl"><div className="mb-5 flex items-center justify-between"><div><h2 id="louis-vuitton-title" className="font-serif text-2xl text-plum">Louis Vuitton perfumes</h2><p className="mt-1 text-sm text-gray-600">Explore the complete collection.</p></div><button type="button" aria-label="Close Louis Vuitton collection" onClick={()=>setShowLouisVuitton(false)} className="rounded px-3 py-1 text-2xl leading-none hover:bg-blush">&times;</button></div><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{products.filter(p=>p.brand?.toLowerCase()==='louis vuitton').map(p=>(<div key={p._id||p.name} className="rounded-lg border border-blush bg-gradient-to-br from-pink-100 via-white to-rose-100 p-3"><div className="flex h-48 justify-center overflow-hidden rounded bg-blush/60">{p.image?<img src={p.image} alt={p.name} className="h-full w-full object-cover"/>:<Bottle color={p.color}/>}</div><h3 className="mt-2 text-sm">{p.name}</h3><p className="font-semibold">${p.price}</p><button disabled={demo} onClick={()=>add(p)} className="btn mt-2 w-full bg-black bg-none text-white hover:bg-zinc-900 disabled:opacity-50">Add to cart</button></div>))}</div>{products.filter(p=>p.brand?.toLowerCase()==='louis vuitton').length===0&&<p className="py-8 text-center text-gray-600">No Louis Vuitton perfumes are available yet.</p>}</section></div>}
    <h2 id="shop" className="title">Our bestsellers</h2>
    <div className="mb-4 flex justify-center gap-2">{['all','women','men','unisex'].map(c=>(<button key={c} onClick={()=>setCat(c)} className={`rounded-full border border-mauve px-4 py-1 text-base capitalize ${cat===c?'bg-plum bg-none text-white':''}`}>{c}</button>))}</div>
    {demo&&<p className="mb-3 text-center text-sm text-red-700">Showing sample products. The server is not connected, so ordering is off.</p>}
    <div className="wrap grid grid-cols-2 gap-3 md:grid-cols-4">{products.filter(p=>cat==='all'||p.category===cat).map(p=>(<div key={p._id||p.name} className="rounded-lg border border-blush bg-gradient-to-br from-pink-100 via-white to-rose-100 p-3"><div className="flex h-48 justify-center overflow-hidden rounded bg-blush/60">{p.image?<img src={p.image} alt={p.name} className="h-full w-full object-cover"/>:<Bottle color={p.color}/>}</div><h3 className="mt-2 text-sm">{p.name}</h3><p className="font-semibold">${p.price}</p><button disabled={demo} onClick={()=>add(p)} className="btn mt-2 w-full bg-black bg-none text-white hover:bg-zinc-900 disabled:opacity-50">Add to cart</button></div>))}</div>
    <Banner title="Find your perfect signature scent" color="#c99bc0" image="/images/site-background.png"><a href="#shop" className="btn inline-block">Explore perfumes</a></Banner>
    <h2 id="about" className="title">Why choose Luxury perfume?</h2>
    <div className="wrap grid grid-cols-2 gap-4 text-center text-sm md:grid-cols-4">{['Premium ingredients','Long lasting','Cruelty free','Perfect for gifting'].map(t=><p key={t} className="rounded-lg bg-blush p-5">{t}</p>)}</div>
    <Banner title="The art of fine fragrances" color="#cf9a45" image="/images/site-background.png"/>
    <h2 className="title">Follow us on Instagram</h2>
    <div className="wrap mb-8 grid grid-cols-2 gap-2 md:grid-cols-4">{seed.slice(0,4).map(p=><div key={p.name} className="h-40 overflow-hidden rounded bg-blush">{p.image?<img src={p.image} alt={p.name} className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center"><Bottle color={p.color} className="h-20"/></div>}</div>)}</div>
  </>);
}

function Auth({setUser}){
  const [reg,setReg]=useState(false),[f,setF]=useState({}),[err,setErr]=useState(''),go=useNavigate();
  const submit=async e=>{e.preventDefault();try{const {data}=await api.post(`/auth/${reg?'register':'login'}`,f);localStorage.setItem('token',data.token);localStorage.setItem('user',JSON.stringify(data.user));setUser(data.user);go('/cart')}catch(x){setErr(msg(x))}};
  return (<form onSubmit={submit} className="mx-auto my-10 max-w-sm space-y-3 px-4"><h1 className="title">{reg?'Create account':'Log in'}</h1>{(reg?['name','email','password']:['email','password']).map(k=><input key={k} required type={k==='name'?'text':k} placeholder={k} aria-label={k} className="field" onChange={e=>setF({...f,[k]:e.target.value})}/>)}<p className="text-sm text-red-700">{err}</p><button className="btn w-full">{reg?'Create account':'Log in'}</button><button type="button" className="text-sm underline" onClick={()=>setReg(!reg)}>{reg?'I already have an account':'Create an account'}</button></form>);
}

function Cart({cart,setCart}){
  const [orders,setOrders]=useState([]),[address,setAddress]=useState(''),[note,setNote]=useState('');
  const fetchOrders=()=>api.get('/orders').then(r=>setOrders(r.data)).catch(e=>setNote(msg(e)));
  useEffect(()=>{fetchOrders()},[]);
  const order=async e=>{e.preventDefault();try{await api.post('/orders',{address,items:cart.map(i=>({id:i._id,qty:i.qty}))});setCart([]);setNote('Order placed.');fetchOrders()}catch(x){setNote(msg(x))}};
  return (<div className="wrap my-8 max-w-xl"><h1 className="title">Your cart</h1>{!cart.length&&<p>Your cart is empty. <Link to="/" className="underline">Browse perfumes</Link></p>}{cart.map(i=>(<p key={i._id} className="flex justify-between border-b border-blush py-2"><span>{i.name} × {i.qty}</span><span>${i.price*i.qty} <button className="ml-3 underline" onClick={()=>setCart(cart.filter(x=>x._id!==i._id))}>Remove</button></span></p>))}{cart.length>0&&<form onSubmit={order} className="mt-4 space-y-3"><p className="font-semibold">Total: ${cart.reduce((s,i)=>s+i.price*i.qty,0)}</p><input required className="field" placeholder="Delivery address" value={address} onChange={e=>setAddress(e.target.value)}/><button className="btn">Place order</button></form>}<p className="my-3 text-sm">{note}</p><h2 className="title">Your orders</h2>{orders.map(o=><p key={o._id} className="text-sm">{new Date(o.createdAt).toLocaleDateString()}: {o.items.map(i=>`${i.name} × ${i.qty}`).join(', ')} (${o.total})</p>)}</div>);
}

function Admin({refresh}){
  const [f,setF]=useState({category:'women',color:'#d98a9a',brand:''}),[note,setNote]=useState('');
  const save=async e=>{e.preventDefault();try{await api.post('/products',f);setNote('Product added.');refresh()}catch(x){setNote(msg(x))}};
  const set=k=>e=>setF({...f,[k]:e.target.value});
  return (<form onSubmit={save} className="mx-auto my-10 max-w-sm space-y-3 px-4"><h1 className="title">Add product</h1><input required className="field" placeholder="Name" onChange={set('name')}/><input required type="number" min="0" className="field" placeholder="Price" onChange={set('price')}/><select className="field" onChange={set('category')}><option>women</option><option>men</option><option>unisex</option></select><input className="field" placeholder="Brand" onChange={set('brand')}/><input type="color" value={f.color} aria-label="Bottle color" onChange={set('color')}/><button className="btn w-full">Add product</button><p>{note}</p></form>);
}

function App(){
  const [user,setUser]=useState(load('user')),[cart,setCart]=useState(load('cart')||[]),[products,setProducts]=useState(seed),[demo,setDemo]=useState(true);
  const refresh=()=>api.get('/products').then(r=>{if(Array.isArray(r.data)){setProducts(r.data);setDemo(false)}}).catch(()=>{});
  useEffect(()=>{refresh()},[]);
  useEffect(()=>localStorage.setItem('cart',JSON.stringify(cart)),[cart]);
  const add=p=>setCart(c=>c.some(i=>i._id===p._id)?c.map(i=>i._id===p._id?{...i,qty:i.qty+1}:i):[...c,{...p,qty:1}]);
  return (<BrowserRouter><nav className="wrap flex items-center justify-between py-4 text-sm"><Link to="/" className="font-serif text-xl text-plum">Luxury perfume</Link><div className="flex gap-4">{user?.role==='admin'&&<Link to="/admin">Admin</Link>}<Link to="/cart">Cart ({cart.reduce((s,i)=>s+i.qty,0)})</Link>{user?<button onClick={()=>{localStorage.removeItem('token');localStorage.removeItem('user');setUser(null)}}>Log out</button>:<Link to="/login">Log in</Link>}</div></nav>
    <Routes><Route path="/" element={<Home products={products} add={add} demo={demo}/>}/><Route path="/login" element={<Auth setUser={setUser}/>}/><Route path="/cart" element={user?<Cart cart={cart} setCart={setCart}/>:<Navigate to="/login"/>}/><Route path="/admin" element={user?.role==='admin'?<Admin refresh={refresh}/>:<Navigate to="/"/>}/></Routes>
    <footer className="bg-plum py-8 text-center text-sm text-white">© 2026 Luxury perfume</footer></BrowserRouter>);
}
createRoot(document.getElementById('root')).render(<App/>);
