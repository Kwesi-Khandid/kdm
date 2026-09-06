const express = require('express');
const passport = require('passport');
const router = express.Router();
const {db}= require("../config/conn");
const path = require("path");
const fs = require("fs");
const{OAuth2Client}= require("google-auth-library")
const client = new OAuth2Client('943057139710-d1cjtgc0d1e8tol0bfdipsgu1a6qgkcp.apps.googleusercontent.com');
const axios = require("axios");


router.get('/', async(req,res)=>{
  if(req.session.buyer && req.session.buyer.loggedIn){
    res.json({success: true, buyer: req.session.buyer, loggedIn:true})
  }
  else {
    res.status(401).json({
      success: false,
      message: "You are not logged in"
    });
  }
})



router.post('/googleSignin', async(req,res)=>{
  const token = req.body.token
  try{
  const ticket = await client.verifyIdToken({
    idToken : token,
    audience:'943057139710-d1cjtgc0d1e8tol0bfdipsgu1a6qgkcp.apps.googleusercontent.com'
  });
  const payload = ticket.getPayload();
  const values =[payload.email,payload.name,payload.picture]
  const[check] = await db.query("SELECT * FROM buyer WHERE email = ?",[payload.email])
  if(check.length===0){
     await db.query("INSERT INTO buyer(email,buyername,imagelink) VALUES(?,?,?)",values)
     req.session.email = payload.email;
     req.session.buyername = payload.name;
     res.json({success: true});
  }
  else if(check.length !==0 && check[0].contact?.trim()){
   const{
    contact,
    email,
    buyerlocation
   }=check[0] || {}

   const buyerdata={
    contact,
    email,
    buyername:payload.name,
    buyerlocation,
    buyerloggedIn:true
   }

  req.session.buyer = buyerdata;
  res.json({success: true, buyer: req.session.buyer});
  }else{
    req.session.email = payload.email;
    req.session.buyername = payload.name;
    res.json({success: true, requiresPhone:true});
  }
 
  }catch(error){
    console.error(error);
  }
})  


router.post('/location', async(req,res)=>{
  const{latitude,longitude} = req.body
  const buyeremail = req.session.email
  const LOCATIONIQ_API_KEY = process.env.LOCATIONIQ_API_KEY;
  const response = await axios.get(`https://eu1.locationiq.com/v1/reverse?key=${LOCATIONIQ_API_KEY}&lat=${latitude}&lon=${longitude}&format=json`);
  const result = response.data;
  const buyerlocation = result.display_name;
  await db.query("UPDATE buyer SET latitude=?, longitude =?, buyerlocation=?  WHERE email =? ",[latitude,longitude,buyerlocation,buyeremail]);
  req.session.buyerlocation = buyerlocation
  res.json({success:true, buyerlocation:buyerlocation});
})


router.post('/phone', async(req,res)=>{
  const contact = req.body.phone;
  const email = req.session.email;
  const buyerlocation = req.session.buyerlocation;
  const buyername = req.session.buyername;
  const[phoneCheck] = await db.query("SELECT * FROM buyer WHERE contact =?",[contact]);
  if(phoneCheck.length>0){
    res.json({success:false, message:"phone number already registered"});
  }
  else{
  await db.query("UPDATE buyer SET contact=? WHERE email = ?",[contact,email]);
  req.session.buyer={
    contact,
    email,
    buyername,
    buyerlocation,
    buyerloggedIn:true
  };
   res.json({success:true, buyer: req.session.buyer,});
  }
})


module.exports = router;