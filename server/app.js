import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import seed from './products.js';

const {Schema,model}=mongoose;
const User=model('User',new Schema({name:{type:String,required:true},email:{type:String,required:true,unique:true,lowercase:true},password:String,role:{type:String,default:'user'}}));
const Product=model('Product',new Schema({name:{type:String,required:true,unique:true},category:{type:String,enum:['women','men','unisex']},price:{type:Number,required:true,min:0},color:String,image:String,brand:String}));
const Order=model('Order',new Schema({user:{type:Schema.Types.ObjectId,ref:'User'},items:[{name:String,price:Number,qty:Number}],total:Number,address:{type:String,required:true}},{timestamps:true}));

let ready;
const connect=()=>ready??=mongoose.connect(process.env.MONGODB_URI).then(async()=>{
  await Product.bulkWrite(seed.map(product=>({
    updateOne:{
      filter:{name:product.name},
      update:{$set:product},
      upsert:true
    }
  })));
  await Product.deleteMany({name:{$nin:seed.map(product=>product.name)}});
}).catch(e=>{ready=undefined;throw e});

const h=fn=>(req,res,next)=>fn(req,res).catch(next);
const fail=(res,code,message)=>res.status(code).json({message});
const session=u=>({token:jwt.sign({id:u.id,role:u.role},process.env.JWT_SECRET,{expiresIn:'7d'}),user:{name:u.name,email:u.email,role:u.role}});
const auth=(req,res,next)=>{
  try{req.user=jwt.verify(req.headers.authorization?.split(' ')[1],process.env.JWT_SECRET);next()}
  catch{fail(res,401,'Please log in again.')}
};

const app=express();
app.use(cors(),express.json());
app.use((req,res,next)=>connect().then(()=>next(),next));
export default app;

app.post('/api/auth/register',h(async(req,res)=>{
  const {name,email,password}=req.body;
  if(!name||!email||typeof password!=='string'||password.length<8) return fail(res,400,'Enter a name, email and password of 8+ characters.');
  const mail=String(email).toLowerCase();
  if(await User.exists({email:mail})) return fail(res,409,'That email is already registered.');
  const role=mail===process.env.ADMIN_EMAIL?.toLowerCase()?'admin':'user';
  res.status(201).json(session(await User.create({name,email:mail,role,password:await bcrypt.hash(password,10)})));
}));
app.post('/api/auth/login',h(async(req,res)=>{
  const u=await User.findOne({email:String(req.body.email).toLowerCase()});
  if(!u||!await bcrypt.compare(String(req.body.password),u.password)) return fail(res,401,'Wrong email or password.');
  res.json(session(u));
}));
app.get('/api/products',h(async(req,res)=>res.json(await Product.find())));
app.post('/api/products',auth,h(async(req,res)=>{
  if(req.user.role!=='admin') return fail(res,403,'Admins only.');
  const {name,category,price,color,image,brand}=req.body;
  res.status(201).json(await Product.create({name,category,price,color,image,brand}));
}));
app.post('/api/orders',auth,h(async(req,res)=>{
  const list=Array.isArray(req.body.items)?req.body.items:[];
  const found=await Product.find({_id:{$in:list.map(i=>i.id)}});
  const items=found.map(p=>({name:p.name,price:p.price,qty:Math.max(1,Math.min(20,Math.floor(list.find(i=>i.id===p.id).qty)||1))}));
  if(!items.length) return fail(res,400,'Your cart is empty.');
  res.status(201).json(await Order.create({user:req.user.id,items,address:req.body.address,total:items.reduce((s,i)=>s+i.price*i.qty,0)}));
}));
app.get('/api/orders',auth,h(async(req,res)=>res.json(await Order.find({user:req.user.id}).sort('-createdAt'))));
app.use((e,req,res,next)=>{console.error(e);fail(res,500,'Server error. Try again.')});
