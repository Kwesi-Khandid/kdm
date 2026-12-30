// const express = require('express');
// const router = express.Router();
// const {db}= require("../config/conn");

// router.get('/', async (req, res) => {
//     try{
//     const{rows:shops} = await db.query("SELECT * FROM shop");
//     const{rows:reviews} = await db.query("SELECT * FROM review r JOIN buyer b ON r.buyerid = b.buyerid JOIN shop s ON r.shopid = s.shopid");
//     if(shops.length ===0){
//     res.status(400).json({success:false, data:[]})
//     }else{
//         req.session.shopdata={
//         shopid : shops[0].shopid,
//         sellerid: shops[0].sellerid
//     };

//     return res.status(200).json({
//         success:true,
//         shops,
//         shopdata:req.session.shopdata,
//         reviews
//     });
//     }

//     }catch(error){
//         console.error(error)
//         res.status(500).json({success:false, message:"error getting shop data"});
//     }
// });


// module.exports = router;
const express = require("express");
const router = express.Router();
const { db } = require("../config/conn");

router.get("/", async (req, res) => {
  try {
    const [shopsRes, reviewsRes] = await Promise.all([
      db.query("SELECT * FROM shop"),
      db.query(
        `SELECT r.reviewid, r.review, r.shopid, r.buyerid,
                b.buyername, b.imagelink AS buyer_image,
                s.shopname, s.storelocation
         FROM review r
         JOIN buyer b ON r.buyerid = b.buyerid
         JOIN shop s ON r.shopid = s.shopid`
      ),
    ]);

    return res.status(200).json({
      success: true,
      shops: shopsRes.rows,
      reviews: reviewsRes.rows,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "error getting shop data" });
  }
});

module.exports = router;