const express = require('express');
const router = express.Router();
const {db}= require("../config/conn");
const { adsense_v1_4 } = require('googleapis');

router.get('/buyerorders/:buyeremail', async(req,res)=>{
  try{
  const buyeremail = req.params.buyeremail;
  const {rows:getbuyerId} = await db.query("SELECT * FROM buyer WHERE email = $1",[buyeremail]);
  const buyerid = getbuyerId[0]?.buyerid;
  const{rows: getorders} = await db.query(`SELECT o.orderid,o.quantity,o.orderstatus,o.shopid,i.cloudinary,i.itemname,i.itemprice FROM orders o JOIN item i ON o.itemid = i.itemid WHERE o.buyerid=$1`,[buyerid])
  res.json({success: true, orders:getorders})
 }catch(error){
  console.error(error);
  res.json({success:false, message:"error getting orders"})
 }
})


router.delete('/buyerorders/:orderid', async(req,res)=>{
  const orderid = req.params.orderid;
  await db.query("DELETE FROM orders WHERE orderid=$1",[orderid]);
  res.status(200).json({success:true})
})

router.get('/:shopid', async(req,res)=>{
   const shopid = req.params?.shopid;
    try{
    const{rows:items} = await db.query("SELECT * FROM item WHERE shopid =$1",[shopid]);
    const{rows:shopinfo} = await db.query("SELECT * FROM shop WHERE shopid =$1",[shopid]);
    if(shopinfo.length===0){
      throw new Error("no record found");
    }
    res.json({items,shopinfo});

}catch(err){
  console.error(err)
  res.status(500).json({ error: "Something went wrong" });
}
    
});


router.post('/placeorder', async(req,res)=>{
  try{
  const cartItems = req.body.filterCart;
  const buyeremail = req.body.buyeremail;
  if(!Array.isArray(cartItems)||cartItems.length===0){
   return  res.status(400).json({success: false, message:"cart is empty"});
  }
  const{rows:check} = await db.query("SELECT buyerid FROM buyer WHERE email =$1",[buyeremail]);
  if(check.length ===0){
    throw new Error("buyer do not exist");
  }
  const buyerid = check[0].buyerid

  const values = [];

  const placeholder = cartItems.map((item, index) =>{
    const baseIndex = index * 4;
    values.push(item.shopid, item.quantity, item.id, buyerid);
    return `($${baseIndex + 1}, $${baseIndex+2}, $${baseIndex+3}, $${baseIndex+4})`
  })
  .join(", ")

    const query =`INSERT INTO orders(shopid,quantity,itemid,buyerid) VALUES ${placeholder}`;
    await db.query(query,values);  
    res.status(201).json({success: true, message:"order placed successfully"});
    }catch(error){
      console.error(error);
       res.status(500).json({success: false, message:"failed to place order"});
    }
   
});

router.post("/review", async(req,res)=>{

  const{email,shopid} = req.query;
  const message = req.body?.review;
  
  try{

  if(!message || message.trim() === ""){throw new Error("review is empty")}
  const{rows: buyer} = await db.query("SELECT buyerid FROM buyer WHERE email = $1",[email]);
  if(buyer.length ===0){
    throw new Error ("buyer not found")
  }
  const buyerid = buyer[0]?.buyerid
  await db.query("INSERT INTO review(buyerid,shopid,review) VALUES ($1,$2,$3)",[buyerid,shopid,message]);
  res.status(200).json({success:true});
  }catch(error){
    console.error("Error posting review", error)
    res.status(500).json({success:false, message:"error occured"})
  }
 
})



// router.post("/reaction", async(req,res)=>{
//   console.log(req.query);
//   console.log(req.body);
// })
 
module.exports= router;