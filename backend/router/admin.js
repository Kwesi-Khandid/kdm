// const express = require('express');
// const router = express.Router();
// const {db}= require("../config/conn");
// const path = require("path");
// const fs = require("fs");
// const nodemailer = require('nodemailer');
// const axios = require("axios");
// const{google} = require("googleapis");
// const { MIMEType } = require('util');
// const{encryption,decryption} = require("../config/utility");
// const ask = require('../openai');
// const {deleteAllImagesInFolder} = require('../config/cloudinaryDel');
// const { error } = require('console');
// const { createClient } = require('@supabase/supabase-js');
// const argon2 = require("argon2");


// // router.get("/" ,async(req,res)=>{
// //     const e= "admin@kdm";
// //     const c= "aklifrank@.666";
// //     const he = await argon2.hash(e);
// //     const hc = await argon2.hash(c);

// //     const ehe = encryption(he);
// //     const ehc = encryption(hc);

// //     await db.query("UPDATE admin666 SET e = $1 , c= $2 WHERE id=0",[ehe,ehc])
// //     console.log("admin updated successfully");
// //     res.json({success:true});

// // })

// const isAdmin =(req,res,next)=>{
//     if(req.session?.adminLoggedIn || req.session.admin ){
//         return next();
//     }else{
//         return res.status(401).json({success:false, message:"Unauthorized access",redirectUrl:"/adminauth"})
//     }
// }
// // router.use(isAdmin);


// router.get("/pending", async(req,res)=>{
//  try{
//     const incomplete_query = await db.query("SELECT COUNT(DISTINCT sellerid) AS incompletes FROM seller WHERE complete = 0");
//     const incomplete = incomplete_query.rows[0].incompletes;

//     const  pending_query= await db.query("SELECT * FROM seller WHERE complete = 1 AND verified = 0");
//     const pending = pending_query.rows;

//     const  regSellers_query = await db.query("SELECT TO_CHAR(dates, 'YYYY-MM') AS month, COUNT( DISTINCT shopid) AS shops FROM shop GROUP BY TO_CHAR(dates, 'YYYY-MM') ORDER BY month");
//     const regSellers = regSellers_query.rows;

//     const  regBuyers_query= await db.query("SELECT TO_CHAR(dates,'YYYY-MM') AS month, COUNT(DISTINCT buyerid) AS buyers FROM buyer GROUP BY TO_CHAR(dates, 'YYYY-MM') ORDER BY month");
//     const regBuyers = regBuyers_query.rows;
    
//     const countregBuyers_query = await db.query("SELECT COUNT(DISTINCT buyerid) AS regbuyers FROM buyer")
//      const countregBuyers = countregBuyers_query.rows[0].regbuyers;
     
//     const  approved_query =  await db.query("SELECT COUNT(DISTINCT sellerid) AS approvedstores FROM seller WHERE verified = 1");
//     const approved = approved_query.rows[0].approvedstores;

//     const  pendings_approvalquery =   await db.query("SELECT COUNT(DISTINCT sellerid) AS pendingapproval FROM seller WHERE verified = 0");
//     const pendings = pendings_approvalquery.rows[0].pendingapproval;
  
//     const  disapproved_query = await db.query("SELECT COUNT(DISTINCT Did) AS rejected FROM disapproved");
//     const disapproved = disapproved_query.rows[0].rejected;

//     const  redlist_query = await db.query("SELECT COUNT(DISTINCT rid) AS redlistings FROM redlist");
//     const redlist = redlist_query.rows[0].redlistings

//     const io = req.app.get("io");
//     io.emit("stats",{ incomplete:incomplete, countregBuyers:countregBuyers, regSellers:regSellers, regBuyers:regBuyers, approved:approved,pendings:pendings,disapproved:disapproved,redlist:redlist})
    
//     res.status(201).json({success: true,incomplete:incomplete, pending: pending,regSellers:regSellers, regBuyers:regBuyers, countregBuyers:countregBuyers, approved:approved,pendings:pendings,disapproved:disapproved,redlist:redlist});
//     //using socket io in router
//    }catch(error){
//     console.error(error);
//     res.status(500).json({success:false,pending:[], message:error.message });
//    }
// })


// router.post("/approve", async(req,res)=>{
//     const client = await db.connect();
//     try{
//     const sellerid = req.body.sellerid;
//     await client.query("BEGIN");

//     const verify = await client.query("UPDATE seller SET verified = 1 WHERE sellerid =$1", [sellerid]);
//         if(verify.rowCount >0){  
//         await client.query("INSERT into shop (contact,email,sellerid,category,shopname,latitude,longitude,shopkey,paymentoption) SELECT contact,email,sellerid,category,shopname,latitude,longitude,shopkey,paymentoption FROM seller WHERE sellerid=$1", [sellerid]);
       
//         const data_query = await client.query("SELECT * FROM shop WHERE sellerid=$1", [sellerid]);
//          const data = data_query.rows;
//         if(data.length===0){
//         throw new Error("error fetching shop data");
//         }
//         // const email = data [0].email;
//         // const shopname = data [0].shopname;
//         // const latitude = data [0].latitude;
//         // const longitude = data [0].longitude;
//         const{email,shopname,latitude,longitude} = data[0];
//         // Email transport setup
//         try{
//         const transporter = nodemailer.createTransport({
//             host:process.env.SMTPHOST,
//             port: 465,
//             secure: true,
//             auth: {
//                 user: process.env.SMTPUSER,
//                 pass: process.env.SMTPPASS
//             }
//         });
//         // Send email
//         await transporter.sendMail({
//             from: 'khandidmart@gmail.com',
//             to: email,
//             subject: 'Shop created',
//             text: `Your unique shopename is ${shopname}`,
//             html: `<p>This is your unique shopname: ${shopname} use it with your access  key to log into your store</p>`
//         });
            
//         //converting user latitude and longitude to location
//         const LOCATIONIQ_API_KEY = process.env.LOCATIONIQ_API_KEY;
//         const response = await axios.get(`https://eu1.locationiq.com/v1/reverse?key=${LOCATIONIQ_API_KEY}&lat=${latitude}&lon=${longitude}&format=json`);
//         const result = response.data;
//         const storelocation = result.display_name;
//         await client.query("UPDATE shop SET storelocation=$1 WHERE sellerid=$2", [storelocation,sellerid]);
//           }catch(error){
//             console.error(error); 
//           }  

//         //using shopinfo to genetare about info

//           try{
//             const  shopinfo_query = await client.query("SELECT * FROM shop WHERE sellerid =$1", [sellerid]);
//             const shopinfo = shopinfo_query.rows
//             if(shopinfo.length===0){
//             throw new Error("no record found");
//             }
//             const{
//             storelocation,
//             contact,
//             email,
//             shopname,
//             category,
//             paymentoption
//             }=shopinfo[0] || {}

//             const content = `write a very short About of a shop in a paragraph to a buyer using the following details location of shop is :${storelocation},this is the phone number of shop owner:${contact},the shop name is:${shopname},email is:${email} what the shop provides is${category} and paymentoption${paymentoption} feel to arrange the details in the order best that suit you`
//             const aboutshop = await ask(content)
//             await client.query("UPDATE shop SET aboutshop=$1 WHERE sellerid =$2",[aboutshop,sellerid]);
//           }catch(err){
//             console.error(err);
//           }

//         //using refreshtoken to create folder
        
//           try{
//             const  seller_data = await client.query("SELECT * FROM seller WHERE email=$1",[email]);
//             const rows = seller_data.rows;
//             if (rows.length === 0) {
//                 throw new Error("seller not found");
//             }

//             const storedrefreshToken = rows[0].refreshToken;
//             if (!storedrefreshToken) {
//                 throw new Error("Missing refresh token");
//             }

//             const oauth2client = new google.auth.OAuth2(
//             process.env.GOOGLE_CLIENT_ID,
//             process.env.GOOGLE_CLIENT_SECRET,
//             process.env.REDIRECT_URI );
        
//             const decryptrefreshToken = decryption(storedrefreshToken)
//             oauth2client.setCredentials({ refresh_token: decryptrefreshToken });
//             const { token } = await oauth2client.getAccessToken();
            
//             //updating database with new refrshtoken
//             const credentials = oauth2client.credentials;
//             if (credentials.refresh_token) {
//                 const encrypt_refreshtoken = encryption(credentials.refresh_token);
//                 await client.query("UPDATE seller SET refreshToken=$1 WHERE email = $2", [encrypt_refreshtoken, email]);
        

//             const drive = google.drive({ version: 'v3', auth: oauth2client });

//             const folder = await drive.files.create({
//                 resource: {
//                 name: shopname,
//                 mimeType: "application/vnd.google-apps.folder"
//                 },
//                 fields: "id,name" });
        
//             const folderid = folder.data.id;
//             await client.query("UPDATE shop SET folderid=$1 WHERE sellerid=$2", [folderid,sellerid]);
//             }

//             }catch(error){
//                 console.error(error);
//             }
//     await client.query("COMMIT");
      
//     res.json({ success: true, message: "store created successfully"});
//     }
    
//     }catch(error){
//         await client.query("ROLLBACK")
//         console.error("Transaction failed", error);
//         res.status(404).json({success: false, message: "error creating stores"});
//     }finally{
//         client.release();
//     }

// });


// router.post("/rejectseller",async(req,res)=>{
//     const client = await db.connect();
//     const supabase = createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);

//     const extractpath=(fileurl)=>{
//         const parts = fileurl.split("/object/public/")[1];
//         return parts.substring(parts.indexOf("/")+1);
//     }

//     const ids = req.body.ids;
//     if(!Array.isArray(ids) || ids.length===0){
//         return res.status(400).json({success:false, message:"No item selected"});
//     }

//     try{
//     await client.query("BEGIN");

//     const {rows: rejected} = await client.query(`SELECT * FROM seller WHERE sellerid = ANY($1)`,[ids]);
    
//     for (const row of rejected){
        
//         if(row.selfie){
//         const selfiefilepath = extractpath(row.selfie);
//         const{error} = await supabase.storage.from(process.env.SUPABASE_BUCKET).remove([selfiefilepath]);
//         if(error){
//             console.error("supabase error",error.message)
//         }
//         }

//         if(row.idcard){
//             const idfilepath = extractpath(row.idcard);
//             const{error} = await supabase.storage.from(process.env.SUPABASE_BUCKET).remove([idfilepath]);
//            if(error){
//             console.error("supabase error",error.message)
//             }
//         }
//     }

//     //PUTTING REJECTED EMAILS IN SEPARATE DATABASE
//    const rejectedEmails = rejected.map(seller => seller.email);
//         if (rejectedEmails.length > 0) {
//             // const emailPlaceholders = rejectedEmails.map((_, i) =>`$${i + 1}`).join(",");
//             // Increment disapprovecount for existing, insert new with count 1
//             const batchDisapproveQuery = `
//                 INSERT INTO disapproved (email, disapprovecount)
//                 SELECT unnest($1::text[]), 1
//                 ON CONFLICT(email) 
//                 DO UPDATE SET disapprovecount = disapprovecount + 1;
//             `;
           
//             const batchDisapproveValues = [rejectedEmails];

//             await client.query(batchDisapproveQuery, batchDisapproveValues);

//             const insertRedlistQuery = `
//                 INSERT INTO redlist (email)
//                 SELECT d.email
//                 FROM disapproved d
//                 WHERE d.disapprovecount >= 3
//                 AND d.email = ANY($1)
//                 ON CONFLICT(email) DO NOTHING;
//             `;
//             await client.query(insertRedlistQuery, batchDisapproveValues);
//         }

        
//         await client.query(`DELETE FROM seller WHERE sellerid = ANY($1)`, [ids]);

//         await client.query("COMMIT");

//         return res.status(200).json({ success: true, message: "Sellers rejected successfully" });

//     } catch (error) {
//         console.error('Error in rejectseller route:', error);
//         try{
//             await client.query("ROLLBACK");
//         }catch(rollbackErr){
//             console.error("Rollback failed",rollbackErr);
//             throw error
//         }
      
//     return res.status(500).json({ success: false, message: "Failed to reject sellers due to a server error." });
//     }finally{
//     client.release();
// }

// });



// router.get("/approvedstores", async(req,res)=>{
//     const{rows: approved}= await db.query("SELECT * FROM seller WHERE complete = 1 AND verified = 1");
//     if(approved.length !==0){
//     res.json({success:true, data:approved});
//     }else{
//         res.json({success:false, data:[]});
//     }
// })




// router.post("/deleteapproved",async(req,res)=>{
//     const client = await db.connect();
//     const supabase = createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
//     const extractpath=(fileurl)=>{
//         const parts = fileurl.split("/object/public/")[1];
//         return parts.substring(parts.indexOf("/")+1);
//     }

//     const ids = req.body.ids;
//     if(!Array.isArray(ids) || ids.length===0){
//     return res.status(500).json({success:false, message:"No item selected"});
//     }
//     try{
//     await client.query("BEGIN");

//     const{rows:delapproved} = await client.query(`SELECT selfie, idcard FROM seller WHERE sellerid = ANY($1)`,[ids]);
//     for (const row of delapproved){
//         if(row.selfie){
//         const selfiefilepath = extractpath(row.selfie);
//         const{error} = await supabase.storage.from(process.env.SUPABASE_BUCKET).remove([selfiefilepath]);
//         if(error){
//             console.error("supabase error",error.message)
//         }
//         }

//         if(row.idcard){
//             const idfilepath = extractpath(row.idcard);
//             const{error} = await supabase.storage.from(process.env.SUPABASE_BUCKET).remove([idfilepath]);
//            if(error){
//             console.error("supabase error",error.message)
//             }
//         }
//     };
//     //PUTING APPROVED DELETED EMAILS IN REDLIST SO THEY DO NOT REGISTER AGAIN
//     const {rows: selleremails}= await client.query(`SELECT email FROM seller WHERE sellerid = ANY($1)`,[ids]);
//     for(const {email} of selleremails){
//         await client.query("INSERT INTO redlist(email) VALUES ($1) ON CONFLICT (email) DO NOTHING", [email]);
//     }

//     const{rows: shops}  = await client.query(`SELECT shopid,shopname FROM shop WHERE sellerid = ANY($1)`,[ids]);
//          //putting shopid in array
//     const shopids = shops.map(r=>r.shopid)  //mapping arrays
//     await Promise.all(
//         shops.map(shop=>{
//         const folderpath = `shops/${shop.shopname}`;
//         return  deleteAllImagesInFolder(folderpath);
//         })
//     );
 
//     await client.query(`DELETE FROM seller WHERE sellerid = ANY($1)`,[ids]);
//     await client.query(`DELETE FROM shop WHERE sellerid = ANY($1)`,[ids]);


//     if(shopids.length>0){
//         await client.query(`DELETE FROM item WHERE shopid = ANY($1)`,[shopids]);
//         await client.query(`DELETE FROM orders WHERE shopid = ANY($1)`,[shopids]);
//         await client.query(`DELETE FROM orders WHERE reaction = ANY($1)`,[shopids]);
//          await client.query(`DELETE FROM orders WHERE usercomment = ANY($1)`,[shopids]);
//         //deleting items and orders based on shopid in array
//     } 
//     await client.query("COMMIT");

//     return  res.status(200).json({success:true, message:"deleted"})
   
//     }catch(error){
//         await client.query("ROLLBACK")
//         console.error("Error in deleteapproved", error);
//         res.status(500).json({message:"Failed to delete", error:error.message});
//     }finally{
//         client.release();
//     }

// });


// router.get("/getredlist",async(req,res)=>{
//     try{
//     const{rows: redlist}  = await db.query("SELECT * FROM redlist");
//     res.status(200).json({success: true, redlist: redlist})
//     }catch(error){
//         console.error(error);
//         res.status(400).json({success: false, message:"Error getting redlist"})
//     }
// })

// router.post("/deleteRedlist",async(req,res)=>{
//     try{
//     const ids = req.body.ids;

//      if(!Array.isArray(ids) || ids.length===0){
//     return res.status(500).json({success:false, message:"No item selected"});
//     }

//     await db.query(`DELETE FROM redlist WHERE rid = ANY($1)`,[ids]);
//        res.status(200).json({success: true})
//     }catch(error){
//         console.error(error)
//         res.status(400).json({success: false, message:"Error getting deleting redlist"})
//     }
// })


// router.get("/getDisapproved", async(req,res)=>{
//     const{rows:disapproved} = await db.query("SELECT * FROM disapproved")
//     if(disapproved.length > 0){
//     res.status(200).json({success: true, disapproved: disapproved});
//     }else{
//         res.json({success:false, data: []});
//     }
// })


// router.post("/deleteDisapproved",async(req,res)=>{
//     try{
//     const ids = req.body.ids;

//     if(!Array.isArray(ids) || ids.length === 0){
//         throw new Error("no ids");
//     }
//     await db.query(`DELETE FROM disapproved WHERE Did = ANY($1)`,[ids]);
//        res.status(200).json({success: true})
//     }catch(error){
//         console.error(error)
//         res.status(400).json({success: false, message:"Error deleting"})
//     }
// });

// router.get("/incomplete",async(req,res)=>{
//     try{
//     const incomplete = await db.query("SELECT * FROM seller WHERE complete = 0");
//     res.status(200).json({success: true, incomplete: incomplete})
//     }catch(error){
//     console.error(error);
//     res.status(400).json({success: false, message:"Error getting redlist"});
//     }
// });

// router.post("/deleteIncomplete",async(req,res)=>{
//     try{  
//     const ids = req.body.ids;
//     if(!Array.isArray(ids)||ids.length === 0){
//          throw new Error("no ids");
//     }
//     await db.query(`DELETE FROM seller WHERE sellerid = ANY($1)`,[ids]);
//     res.status(200).json({success: true});

//     }catch(error){
//         console.error(error);
//         res.status(400).json({success: false, message:"Error deleting "})
//     }
// });

// router.post("/feedback", async(req,res)=>{
    
//     try{
//         const feedback = req.body.feedback;
//         if(!feedback || feedback.trim()===""){
//             return res.status(400).json({success:false , message:"Feedback is empty"})
//         }
//         await db.query("INSERT into feedback(feedbackmessage) VALUES ($1)", [feedback])
//         res.status(201).json({success:true,message:"feedback submit success"})
//     }catch(error){
//         console.error(error)
//         res.status(400).json({success: false, message:"Error"})
//     }
// });


// router.get("/feedbacks", async(req,res)=>{
//     try{
//  const {rows: feedbacks} = await db.query("SELECT * FROM feedback");
//  res.status(200).json({success: true, feedbacks:feedbacks.length > 0 ? feedbacks:[]})
 
// }catch(error){
//     console.error("Error getting feedback", error);
//      res.status(400).json({success: false, message:"failed to get feedback"})
// }
// })


// router.post("/deletefeedback",async(req,res)=>{
//     try{
//     const ids = req.body.ids;
//     if(!Array.isArray(ids)||ids.length === 0){
//          throw new Error("no ids");
//     }
//     await db.query(`DELETE FROM feedback WHERE fid = ANY($1)`,[ids]);
//        res.status(200).json({success: true})
//     }catch(error){
//         console.error(error)
//         res.status(500).json({success: false, message:"Error getting deleting feedback"})
//     }
// });

// module.exports = router;
const express = require("express");
const router = express.Router();
const { db } = require("../config/conn");
const nodemailer = require("nodemailer");
const axios = require("axios");
const { google } = require("googleapis");
const { encryption, decryption } = require("../config/utility");
const ask = require("../openai");
const { deleteAllImagesInFolder } = require("../config/cloudinaryDel");
const { createClient } = require("@supabase/supabase-js");

const isAdmin = (req, res, next) => {
  if (req.session?.adminLoggedIn || req.session?.admin) {
    return next();
  }
  return res.status(401).json({
    success: false,
    message: "Unauthorized access",
    redirectUrl: "/adminauth",
  });
};

const getSupabaseAdmin = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const extractStoragePath = (fileurl) => {
  if (!fileurl) return null;
  const parts = fileurl.split("/object/public/")[1];
  if (!parts) return null;
  return parts.substring(parts.indexOf("/") + 1);
};

const validateIds = (ids) => Array.isArray(ids) && ids.length > 0;

router.use(isAdmin);

router.get("/pending", async (req, res) => {
  try {
    const [
      incompleteRes,
      pendingRes,
      regSellersRes,
      regBuyersRes,
      countRegBuyersRes,
      approvedRes,
      pendingsApprovalRes,
      disapprovedRes,
      redlistRes,
    ] = await Promise.all([
      db.query("SELECT COUNT(DISTINCT sellerid) AS incompletes FROM seller WHERE complete = 0"),
      db.query("SELECT * FROM seller WHERE complete = 1 AND verified = 0"),
      db.query("SELECT TO_CHAR(dates, 'YYYY-MM') AS month, COUNT(DISTINCT shopid) AS shops FROM shop GROUP BY TO_CHAR(dates, 'YYYY-MM') ORDER BY month"),
      db.query("SELECT TO_CHAR(dates, 'YYYY-MM') AS month, COUNT(DISTINCT buyerid) AS buyers FROM buyer GROUP BY TO_CHAR(dates, 'YYYY-MM') ORDER BY month"),
      db.query("SELECT COUNT(DISTINCT buyerid) AS regbuyers FROM buyer"),
      db.query("SELECT COUNT(DISTINCT sellerid) AS approvedstores FROM seller WHERE verified = 1"),
      db.query("SELECT COUNT(DISTINCT sellerid) AS pendingapproval FROM seller WHERE verified = 0"),
      db.query("SELECT COUNT(DISTINCT did) AS rejected FROM disapproved"),
      db.query("SELECT COUNT(DISTINCT rid) AS redlistings FROM redlist"),
    ]);

    const stats = {
      incomplete: Number(incompleteRes.rows[0].incompletes),
      pending: pendingRes.rows,
      regSellers: regSellersRes.rows,
      regBuyers: regBuyersRes.rows,
      countregBuyers: Number(countRegBuyersRes.rows[0].regbuyers),
      approved: Number(approvedRes.rows[0].approvedstores),
      pendings: Number(pendingsApprovalRes.rows[0].pendingapproval),
      disapproved: Number(disapprovedRes.rows[0].rejected),
      redlist: Number(redlistRes.rows[0].redlistings),
    };

    req.app.get("io")?.emit("stats", stats);

    return res.status(200).json({ success: true, ...stats });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, pending: [], message: "Failed to load stats" });
  }
});

router.post("/approve", async (req, res) => {
  const client = await db.connect();
  const sellerid = req.body.sellerid;

  if (!sellerid) {
    client.release();
    return res.status(400).json({ success: false, message: "sellerid is required" });
  }

  let shopRecord;
  try {
    await client.query("BEGIN");

    const verify = await client.query(
      "UPDATE seller SET verified = 1 WHERE sellerid = $1",
      [sellerid]
    );
    if (verify.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ success: false, message: "seller not found" });
    }

    await client.query(
      `INSERT INTO shop (contact, email, sellerid, category, shopname, latitude, longitude, shopkey, paymentoption)
       SELECT contact, email, sellerid, category, shopname, latitude, longitude, shopkey, paymentoption
       FROM seller WHERE sellerid = $1`,
      [sellerid]
    );

    const { rows } = await client.query(
      "SELECT * FROM shop WHERE sellerid = $1",
      [sellerid]
    );
    if (rows.length === 0) {
      throw new Error("error fetching shop data");
    }
    shopRecord = rows[0];
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Transaction failed", error);
    return res.status(500).json({ success: false, message: "error creating store" });
  } finally {
    client.release();
  }

  const { email, shopname, latitude, longitude, contact, category, paymentoption } = shopRecord;
  let storelocation = null;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTPHOST,
      port: 465,
      secure: true,
      auth: {
        user: process.env.SMTPUSER,
        pass: process.env.SMTPPASS,
      },
    });

    await transporter.sendMail({
      from: "khandidmart@gmail.com",
      to: email,
      subject: "Shop created",
      text: `Your unique shopname is ${shopname}`,
      html: `<p>This is your unique shopname: ${shopname} use it with your access key to log into your store</p>`,
    });

    const locRes = await axios.get(
      `https://eu1.locationiq.com/v1/reverse?key=${process.env.LOCATIONIQ_API_KEY}&lat=${latitude}&lon=${longitude}&format=json`
    );
    storelocation = locRes.data?.display_name || null;
    if (storelocation) {
      await db.query(
        "UPDATE shop SET storelocation = $1 WHERE sellerid = $2",
        [storelocation, sellerid]
      );
    }
  } catch (error) {
    console.error("Email/location step error:", error);
  }

  try {
    const prompt = `write a very short About of a shop in a paragraph to a buyer using the following details location of shop is :${storelocation},this is the phone number of shop owner:${contact},the shop name is:${shopname},email is:${email} what the shop provides is${category} and paymentoption${paymentoption} feel to arrange the details in the order best that suit you`;
    const aboutshop = await ask(prompt);
    await db.query(
      "UPDATE shop SET aboutshop = $1 WHERE sellerid = $2",
      [aboutshop, sellerid]
    );
  } catch (error) {
    console.error("About generation error:", error);
  }

  try {
    const { rows } = await db.query(
      "SELECT refreshtoken FROM seller WHERE email = $1",
      [email]
    );
    const storedrefreshToken = rows[0]?.refreshtoken;
    if (!storedrefreshToken) {
      throw new Error("Missing refresh token");
    }

    const oauth2client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.REDIRECT_URI
    );
    oauth2client.setCredentials({ refresh_token: decryption(storedrefreshToken) });
    await oauth2client.getAccessToken();

    const credentials = oauth2client.credentials;
    if (credentials.refresh_token) {
      const encrypted = encryption(credentials.refresh_token);
      await db.query(
        "UPDATE seller SET refreshtoken = $1 WHERE email = $2",
        [encrypted, email]
      );
    }

    const drive = google.drive({ version: "v3", auth: oauth2client });
    const folder = await drive.files.create({
      resource: {
        name: shopname,
        mimeType: "application/vnd.google-apps.folder",
      },
      fields: "id,name",
    });

    await db.query(
      "UPDATE shop SET folderid = $1 WHERE sellerid = $2",
      [folder.data.id, sellerid]
    );
  } catch (error) {
    console.error("Drive folder creation error:", error);
  }

  return res.json({ success: true, message: "store created successfully" });
});

router.post("/rejectseller", async (req, res) => {
  const { ids } = req.body;
  if (!validateIds(ids)) {
    return res.status(400).json({ success: false, message: "No item selected" });
  }

  const client = await db.connect();
  const supabase = getSupabaseAdmin();

  try {
    await client.query("BEGIN");

    const { rows: rejected } = await client.query(
      "SELECT sellerid, email, selfie, idcard FROM seller WHERE sellerid = ANY($1)",
      [ids]
    );

    const storagePaths = rejected
      .flatMap((row) => [extractStoragePath(row.selfie), extractStoragePath(row.idcard)])
      .filter(Boolean);

    if (storagePaths.length > 0) {
      const { error } = await supabase.storage
        .from(process.env.SUPABASE_BUCKET)
        .remove(storagePaths);
      if (error) console.error("supabase error", error.message);
    }

    const rejectedEmails = rejected.map((s) => s.email).filter(Boolean);
    if (rejectedEmails.length > 0) {
      await client.query(
        `INSERT INTO disapproved (email, disapprovecount)
         SELECT unnest($1::text[]), 1
         ON CONFLICT(email)
         DO UPDATE SET disapprovecount = disapproved.disapprovecount + 1`,
        [rejectedEmails]
      );

      await client.query(
        `INSERT INTO redlist (email)
         SELECT d.email
         FROM disapproved d
         WHERE d.disapprovecount >= 3
           AND d.email = ANY($1)
         ON CONFLICT(email) DO NOTHING`,
        [rejectedEmails]
      );
    }

    await client.query("DELETE FROM seller WHERE sellerid = ANY($1)", [ids]);
    await client.query("COMMIT");

    return res.status(200).json({ success: true, message: "Sellers rejected successfully" });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error in rejectseller route:", error);
    return res.status(500).json({ success: false, message: "Failed to reject sellers" });
  } finally {
    client.release();
  }
});

router.get("/approvedstores", async (req, res) => {
  try {
    const { rows: approved } = await db.query(
      "SELECT * FROM seller WHERE complete = 1 AND verified = 1"
    );
    return res.status(200).json({ success: approved.length > 0, data: approved });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, data: [] });
  }
});

router.post("/deleteapproved", async (req, res) => {
  const { ids } = req.body;
  if (!validateIds(ids)) {
    return res.status(400).json({ success: false, message: "No item selected" });
  }

  const client = await db.connect();
  const supabase = getSupabaseAdmin();
  let shops = [];

  try {
    await client.query("BEGIN");

    const { rows: sellers } = await client.query(
      "SELECT email, selfie, idcard FROM seller WHERE sellerid = ANY($1)",
      [ids]
    );

    const storagePaths = sellers
      .flatMap((row) => [extractStoragePath(row.selfie), extractStoragePath(row.idcard)])
      .filter(Boolean);

    if (storagePaths.length > 0) {
      const { error } = await supabase.storage
        .from(process.env.SUPABASE_BUCKET)
        .remove(storagePaths);
      if (error) console.error("supabase error", error.message);
    }

    const emails = sellers.map((s) => s.email).filter(Boolean);
    if (emails.length > 0) {
      await client.query(
        `INSERT INTO redlist (email)
         SELECT unnest($1::text[])
         ON CONFLICT (email) DO NOTHING`,
        [emails]
      );
    }

    const shopRes = await client.query(
      "SELECT shopid, shopname FROM shop WHERE sellerid = ANY($1)",
      [ids]
    );
    shops = shopRes.rows;
    const shopids = shops.map((r) => r.shopid);

    if (shopids.length > 0) {
      await client.query("DELETE FROM orders WHERE shopid = ANY($1)", [shopids]);
      await client.query("DELETE FROM item WHERE shopid = ANY($1)", [shopids]);
    }

    await client.query("DELETE FROM shop WHERE sellerid = ANY($1)", [ids]);
    await client.query("DELETE FROM seller WHERE sellerid = ANY($1)", [ids]);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error in deleteapproved", error);
    return res.status(500).json({ success: false, message: "Failed to delete" });
  } finally {
    client.release();
  }

  await Promise.all(
    shops.map((shop) => deleteAllImagesInFolder(`shops/${shop.shopname}`))
  );

  return res.status(200).json({ success: true, message: "deleted" });
});

router.get("/getredlist", async (req, res) => {
  try {
    const { rows: redlist } = await db.query("SELECT * FROM redlist");
    return res.status(200).json({ success: true, redlist });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error getting redlist" });
  }
});

router.post("/deleteRedlist", async (req, res) => {
  try {
    const { ids } = req.body;
    if (!validateIds(ids)) {
      return res.status(400).json({ success: false, message: "No item selected" });
    }
    await db.query("DELETE FROM redlist WHERE rid = ANY($1)", [ids]);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error deleting redlist" });
  }
});

router.get("/getDisapproved", async (req, res) => {
  try {
    const { rows: disapproved } = await db.query("SELECT * FROM disapproved");
    return res.status(200).json({
      success: disapproved.length > 0,
      disapproved,
      data: disapproved.length > 0 ? undefined : [],
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, data: [] });
  }
});

router.post("/deleteDisapproved", async (req, res) => {
  try {
    const { ids } = req.body;
    if (!validateIds(ids)) {
      return res.status(400).json({ success: false, message: "No ids provided" });
    }
    await db.query("DELETE FROM disapproved WHERE did = ANY($1)", [ids]);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error deleting disapproved" });
  }
});

router.get("/incomplete", async (req, res) => {
  try {
    const { rows: incomplete } = await db.query(
      "SELECT * FROM seller WHERE complete = 0"
    );
    return res.status(200).json({ success: true, incomplete });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error getting incomplete sellers" });
  }
});

router.post("/deleteIncomplete", async (req, res) => {
  try {
    const { ids } = req.body;
    if (!validateIds(ids)) {
      return res.status(400).json({ success: false, message: "No ids provided" });
    }
    await db.query("DELETE FROM seller WHERE sellerid = ANY($1)", [ids]);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error deleting incomplete sellers" });
  }
});

router.post("/feedback", async (req, res) => {
  try {
    const feedback = req.body.feedback;
    if (!feedback || feedback.trim() === "") {
      return res.status(400).json({ success: false, message: "Feedback is empty" });
    }
    await db.query(
      "INSERT INTO feedback(feedbackmessage) VALUES ($1)",
      [feedback.trim()]
    );
    return res.status(201).json({ success: true, message: "feedback submit success" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error submitting feedback" });
  }
});

router.get("/feedbacks", async (req, res) => {
  try {
    const { rows: feedbacks } = await db.query("SELECT * FROM feedback");
    return res.status(200).json({ success: true, feedbacks });
  } catch (error) {
    console.error("Error getting feedback", error);
    return res.status(500).json({ success: false, message: "failed to get feedback" });
  }
});

router.post("/deletefeedback", async (req, res) => {
  try {
    const { ids } = req.body;
    if (!validateIds(ids)) {
      return res.status(400).json({ success: false, message: "No ids provided" });
    }
    await db.query("DELETE FROM feedback WHERE fid = ANY($1)", [ids]);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error deleting feedback" });
  }
});

module.exports = router;