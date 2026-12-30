// const express = require('express');
// const {createDrive,saveImage, UploadToCloudinary} = require("../config/uploads");
// const router = express.Router();
// const {db}= require("../config/conn");
// const multer = require("multer")
// const argon2 = require("argon2");
// const { json } = require('body-parser');
// const storage= multer.memoryStorage();
// const upload = multer({storage});
// const{deleteImages} = require("../config/cloudinaryDel");
// const deleteDriveImage = require("../config/googledriveDel");

// router.get('/:shopid',async(req,res)=>{
//    try{
//    // if(!req.session.shoplogin){
//    //    return res.status(401).json({success:false, message:"user not logged in"})
//    // }

//    const shopid = req.params.shopid ?? 1048
//    const{rows:shopinfo} = await db.query("SELECT * FROM shop WHERE shopid = $1",[shopid]);
//    const {rows:OrderChart}= await db.query("SELECT TO_CHAR(dates,'YYYY-MM') AS month, COUNT(DISTINCT orderid) AS shopOrders FROM orders WHERE shopid= $1 GROUP BY TO_CHAR(dates,'YYYY-MM') ORDER BY month ",[shopid]);
//    const {rows:storeOrders} = await db.query(`
//       SELECT 
//       o.orderid,
//       o.quantity,
//       o.dates,
//       i.itemid,
//       i.itemname,
//       i.itemprice,
//       i.cloudinary,
//       b.buyername,
//       b.email,
//       b.contact,
//       s.shopid 
//       FROM orders o 
//       JOIN item i ON o.itemid = i.itemid 
//       JOIN buyer b ON o.buyerid = b.buyerid
//       JOIN shop s ON i.shopid = s.shopid
//       WHERE s.shopid = $1
//       ORDER BY o.dates DESC
//       `,[shopid]
//    );
     
//    const io = req.app.get("io");
//    io.emit("OrderChartUpdate",OrderChart);

//    res.json({
//       success:true,
//       storeOrders:storeOrders,
//       shopinfo:shopinfo,
//       OrderChart:OrderChart
//    });
//    }catch(error){
//       return res.status(500).json({success:false, message:error})
//    }

// });


// router.post('/upload',upload.array('images',2),createDrive,async(req,res)=>{
//    try{
//    const {title,price,description}= req.body;
//    if(!title || !price){
//       throw new Error("Missing required fields")
//    }
   
//    const quantity = req.body.quantity||0;
//    const{drive,folderid,shopname,shopid,cloudinaryfolder} = req;
 
//    const files = req.files;

//    const uploaded = await saveImage(files,folderid,drive,shopname);
//    const cloudUpload = await UploadToCloudinary(files,cloudinaryfolder,shopname);

//    if (!uploaded || uploaded.length < 2) {
//   throw new Error("At least 2 images (with thumbnails) must be uploaded");
//    }
   
//    if(!uploaded){throw new Error("uploading to drive failed")}
//    const values =[title,price,quantity,shopid,uploaded[0].imageid,cloudUpload[0].public_id,uploaded[1].imageid,cloudUpload[1].public_id,description]
   
//    const query= await db.query("INSERT INTO item(itemname,itemprice,quantity,shopid,itemimage,cloudinary,itemimage2,cloudinary2,descriptions) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)",values)
//    if(!query){throw new Error("Error uploading items")}

//    res.status(201).json({success:true , message:"upload success"});

//    }catch(error){
//     console.error(error);
//     res.status(500).json({success:false, message:"upload failed"});
//    }
// })



// router.post("/shoplogin", async(req,res)=>{
// const shopname = req.body.shopname; 
// const shopkey = req.body.shopkey
//  try{if (!shopname || !shopkey) {
//     return res.status(400).json({success:false, message: "missing details"});
//  }
//  const{rows:check} = await db.query("SELECT * FROM shop WHERE shopname=$1",[shopname]);
//  if (check.length ===0) {
//     throw new Error("seller not found");
//  }
//  const dbshopkey = check[0].shopkey;
//  const verify = await argon2.verify(dbshopkey,shopkey);
//  if(!verify){ throw new Error("verification failed due to wrong access key");}
 
//  req.session.shoplogin = true;
//  req.session.shopname = shopname;

//  const{
//    sellerid,
//    shopid,
//    paymentoption,
//    category,
//  } = check[0] || {}

//  const shopsessiondata = {
//    shopname,
//   sellerid,
//   shopid,
//   paymentoption,
//   category
// }
// req.session.shop = shopsessiondata
  
//  res.status(200).json({success:true,shopsessiondata});
// }catch(error){
//     res.status(500).json({success:false, message:"Server Error"});
// }

// });


// router.post("/deleteorders", async(req,res)=>{
//    try {
//        const ids = req.body.ids;
//    // const placeholder = ids.map(()=>"?").join(",");
//    if(!Array.isArray(ids) || ids.length===0){ throw new Error("no item selected")}
//       await db.query(`DELETE FROM orders WHERE orderid = ANY($1)`,[ids]);
//       res.status(201).json({success:true, redirectUrl:`${process.env.FRONTEND_URL}/seller`});
//    } catch (error) {
//       console.error(error)
//    }
   
// })


// router.get("/items/:storeid",async(req,res)=>{
//    const storeid = req.params.storeid;
//    try {
//    const{rows:items} = await db.query("SELECT * FROM item WHERE shopid = $1",[storeid]);
//    res.status(201).json({success:true, items:items});
//    } catch (error) {
//       console.error(error);
//       res.status(500).json({success:false, message:"Error getting items"})
//    }
// });


// router.post("/deleteSelected", async(req,res)=>{
//    // const placeholder =ids.map(()=>"?").join(",");
//    try{
//       const shopname = req.session?.shopname;
//       const ids = req.body.ids;
//       if(!Array.isArray(ids) || ids.length ===0){ return res.status(400).json({ success: false, message: "No items selected" });}

//       const{rows:itemdata} = await db.query(`SELECT * FROM item WHERE itemid = ANY($1)`,[ids]);
//       const deletePromises =  itemdata.flatMap(data=>{

//       const deletions = [];

//       if(data.cloudinary) deletions.push(deleteImages(data.cloudinary));
//       if(data.cloudinary2) deletions.push(deleteImages(data.cloudinary2));
//       return deletions;
//       });

//       await Promise.all(deletePromises);

//       await db.query(`DELETE FROM item WHERE itemid = ANY($1)`,[ids]);
//       res.status(200).json({success:true, redirectUrl:`${process.env.FRONTEND_URL}/seller/manage`});

//    }catch(error){
//       console.error(error);
//        return res.status(500).json({ success: false, message: "error deleting" });
//    }
// })


// router.put("/update",async(req,res)=>{
//    try{
//     const{id,name,quantity,descriptions} = req.body;
//     if(!id ||!name || !quantity){
//        return res.status(400).json({ success: false, message: "missing fields" })
//     }
//    await db.query("UPDATE item SET itemname=$1, quantity=$2, descriptions=$3 WHERE itemid = $4",[name,quantity,descriptions,id]);
//    res.status(201).json({success:true, redirectUrl:`${process.env.FRONTEND_URL}/seller/manage`});
//    }catch(error){
//       console.error(error);
//       return res.status(500).json({ success: false, message: "error updating item" })
//    }
// })


// module.exports=router;
const express = require("express");
const { createDrive, saveImage, UploadToCloudinary } = require("../config/uploads");
const router = express.Router();
const { db } = require("../config/conn");
const multer = require("multer");
const argon2 = require("argon2");
const upload = multer({ storage: multer.memoryStorage() });
const { deleteImages } = require("../config/cloudinaryDel");

const requireShopSession = (req, res, next) => {
  if (!req.session?.shoplogin || !req.session?.shop?.shopid) {
    return res.status(401).json({ success: false, message: "user not logged in" });
  }
  return next();
};

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;

router.post("/shoplogin", async (req, res) => {
  const { shopname, shopkey } = req.body;
  try {
    if (!shopname || !shopkey) {
      return res.status(400).json({ success: false, message: "missing details" });
    }

    const { rows: check } = await db.query(
      "SELECT * FROM shop WHERE shopname = $1",
      [shopname]
    );
    if (check.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const verify = await argon2.verify(check[0].shopkey, shopkey);
    if (!verify) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const { sellerid, shopid, paymentoption, category } = check[0];
    const shopsessiondata = { shopname, sellerid, shopid, paymentoption, category };

    req.session.shoplogin = true;
    req.session.shopname = shopname;
    req.session.shop = shopsessiondata;

    return res.status(200).json({ success: true, shopsessiondata });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
});

router.post("/upload", requireShopSession, upload.array("images", 2), createDrive, async (req, res) => {
  try {
    const { title, price, description } = req.body;
    if (!title || !price) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const quantity = Number(req.body.quantity || 0);
    const { drive, folderid, shopname, shopid, cloudinaryfolder } = req;
    const files = req.files || [];

    const uploaded = await saveImage(files, folderid, drive, shopname);
    const cloudUpload = await UploadToCloudinary(files, cloudinaryfolder, shopname);

    if (!uploaded || uploaded.length < 2) {
      return res.status(400).json({ success: false, message: "At least 2 images must be uploaded" });
    }
    if (!cloudUpload || cloudUpload.length < 2) {
      throw new Error("Cloudinary upload failed");
    }

    const values = [
      title,
      price,
      quantity,
      shopid,
      uploaded[0].imageid,
      cloudUpload[0].public_id,
      uploaded[1].imageid,
      cloudUpload[1].public_id,
      description,
    ];

    await db.query(
      `INSERT INTO item(itemname, itemprice, quantity, shopid, itemimage, cloudinary, itemimage2, cloudinary2, descriptions)
       VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      values
    );

    return res.status(201).json({ success: true, message: "upload success" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "upload failed" });
  }
});

router.post("/deleteorders", requireShopSession, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: "no item selected" });
    }

    await db.query(
      "DELETE FROM orders WHERE orderid = ANY($1) AND shopid = $2",
      [ids, req.session.shop.shopid]
    );

    return res.status(200).json({
      success: true,
      redirectUrl: `${process.env.FRONTEND_URL}/seller`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "error deleting orders" });
  }
});

router.get("/items/:storeid", async (req, res) => {
  if (!isPositiveInt(req.params.storeid)) {
    return res.status(400).json({ success: false, message: "Invalid storeid" });
  }

  try {
    const { rows: items } = await db.query(
      "SELECT * FROM item WHERE shopid = $1",
      [Number(req.params.storeid)]
    );
    return res.status(200).json({ success: true, items });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error getting items" });
  }
});

router.post("/deleteSelected", requireShopSession, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: "No items selected" });
    }

    const shopid = req.session.shop.shopid;
    const { rows: itemdata } = await db.query(
      "SELECT itemid, cloudinary, cloudinary2 FROM item WHERE itemid = ANY($1) AND shopid = $2",
      [ids, shopid]
    );

    const deletePromises = itemdata.flatMap((data) => {
      const deletions = [];
      if (data.cloudinary) deletions.push(deleteImages(data.cloudinary));
      if (data.cloudinary2) deletions.push(deleteImages(data.cloudinary2));
      return deletions;
    });
    await Promise.all(deletePromises);

    await db.query(
      "DELETE FROM item WHERE itemid = ANY($1) AND shopid = $2",
      [ids, shopid]
    );

    return res.status(200).json({
      success: true,
      redirectUrl: `${process.env.FRONTEND_URL}/seller/manage`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "error deleting" });
  }
});

router.put("/update", requireShopSession, async (req, res) => {
  try {
    const { id, name, quantity, descriptions } = req.body;
    if (!isPositiveInt(id) || !name || quantity === undefined) {
      return res.status(400).json({ success: false, message: "missing fields" });
    }

    const result = await db.query(
      "UPDATE item SET itemname = $1, quantity = $2, descriptions = $3 WHERE itemid = $4 AND shopid = $5",
      [name, Number(quantity), descriptions, Number(id), req.session.shop.shopid]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: "item not found" });
    }

    return res.status(200).json({
      success: true,
      redirectUrl: `${process.env.FRONTEND_URL}/seller/manage`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "error updating item" });
  }
});

router.get("/:shopid", async (req, res) => {
  try {
    const rawShopId = req.params.shopid ?? 1048;
    if (!isPositiveInt(rawShopId)) {
      return res.status(400).json({ success: false, message: "Invalid shopid" });
    }
    const shopid = Number(rawShopId);

    const [shopRes, chartRes, ordersRes] = await Promise.all([
      db.query("SELECT * FROM shop WHERE shopid = $1", [shopid]),
      db.query(
        "SELECT TO_CHAR(dates, 'YYYY-MM') AS month, COUNT(DISTINCT orderid) AS shopOrders FROM orders WHERE shopid = $1 GROUP BY TO_CHAR(dates, 'YYYY-MM') ORDER BY month",
        [shopid]
      ),
      db.query(
        `SELECT o.orderid, o.quantity, o.dates,
                i.itemid, i.itemname, i.itemprice, i.cloudinary,
                b.buyername, b.email, b.contact, s.shopid
         FROM orders o
         JOIN item i ON o.itemid = i.itemid
         JOIN buyer b ON o.buyerid = b.buyerid
         JOIN shop s ON i.shopid = s.shopid
         WHERE s.shopid = $1
         ORDER BY o.dates DESC`,
        [shopid]
      ),
    ]);

    req.app.get("io")?.emit("OrderChartUpdate", chartRes.rows);

    return res.status(200).json({
      success: true,
      storeOrders: ordersRes.rows,
      shopinfo: shopRes.rows,
      OrderChart: chartRes.rows,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to load store data" });
  }
});

module.exports = router;