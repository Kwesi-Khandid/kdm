const express = require("express");
const router = express.Router();
const{decryption} = require("../config/utility");
const argon2 = require("argon2");
const {db}= require("../config/conn");

router.post("/", async(req , res)=>{
    try{
    const{postC,postE} = req.body
    const{rows: data} = await db.query("SELECT * FROM admin666 WHERE id = 0");
    if(data.length <= 0){
        throw new Error("admin details not found")
    }
    const encE = data[0].e;
    const encC = data[0].c;

    const decrpC = decryption(encC);
    const decrpE = decryption(encE);

    const verE = await argon2.verify(decrpE,postE);
    const verC = await argon2.verify(decrpC,postC);

    if(verE && verC){
        req.session.admin = true;
        const adminLoggedIn = true;
        res.status(201).json({success: true,adminLoggedIn: adminLoggedIn})
    }

    }catch(error){
        console.error(error)
        res.status(500).json({success:false, redirecUrl:`${process.env.FRONTEND_URL}/`})
    }
    
})





module.exports = router;