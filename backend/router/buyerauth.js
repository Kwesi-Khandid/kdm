// const express = require('express');
// const passport = require('passport');
// const router = express.Router();
// const { db } = require("../config/conn");
// const path = require("path");
// const fs = require("fs");
// const { OAuth2Client } = require("google-auth-library");
// const client = new OAuth2Client('943057139710-d1cjtgc0d1e8tol0bfdipsgu1a6qgkcp.apps.googleusercontent.com');
// const axios = require("axios");

// router.get('/', async (req, res) => {
//   if (req.session.buyer && req.session.buyer.loggedIn) {
//     res.json({ success: true, buyer: req.session.buyer, loggedIn: true });
//   } else {
//     res.status(401).json({
//       success: false,
//       message: "You are not logged in"
//     });
//   }
// });

// router.post('/googleSignin', async (req, res) => {
//   const token = req.body.token;
//   try {
//     const ticket = await client.verifyIdToken({
//       idToken: token,
//       audience: '943057139710-d1cjtgc0d1e8tol0bfdipsgu1a6qgkcp.apps.googleusercontent.com'
//     });
//     const payload = ticket.getPayload();
//     const values = [payload.email, payload.name, payload.picture];
//     const { rows: check } = await db.query(
//       "SELECT * FROM buyer WHERE email = $1",
//       [payload.email]
//     );

//     if (check.length === 0) {
//       await db.query(
//         "INSERT INTO buyer(email, buyername, imagelink) VALUES($1, $2, $3)",
//         values
//       );
//       req.session.email = payload.email;
//       req.session.buyername = payload.name;
//       res.json({ success: true });
//     } else if (check.length !== 0 && check[0].contact?.trim()) {
//       const { contact, email, buyerlocation } = check[0] || {};
//       const buyerdata = {
//         contact,
//         email,
//         buyername: payload.name,
//         buyerlocation,
//         buyerloggedIn: true
//       };
//       req.session.buyer = buyerdata;
//       res.json({ success: true, buyer: req.session.buyer });
//     } else {
//       req.session.email = payload.email;
//       req.session.buyername = payload.name;
//       res.json({ success: true, requiresPhone: true });
//     }
//   } catch (error) {
//     console.error(error);
//     res.status(401).json({ success: false, message: "Invalid Google token" });
//   }
// });

// router.post('/location', async (req, res) => {
//   const { latitude, longitude } = req.body;
//   const buyeremail = req.session.email;
//   const LOCATIONIQ_API_KEY = process.env.LOCATIONIQ_API_KEY;
//   const response = await axios.get(
//     `https://eu1.locationiq.com/v1/reverse?key=${LOCATIONIQ_API_KEY}&lat=${latitude}&lon=${longitude}&format=json`
//   );
//   const result = response.data;
//   const buyerlocation = result.display_name;
//   await db.query(
//     "UPDATE buyer SET latitude = $1, longitude = $2, buyerlocation = $3 WHERE email = $4",
//     [latitude, longitude, buyerlocation, buyeremail]
//   );
//   req.session.buyerlocation = buyerlocation;
//   res.json({ success: true, buyerlocation: buyerlocation });
// });

// router.post('/phone', async (req, res) => {
//   const contact = req.body.phone;
//   const email = req.session.email;
//   const buyerlocation = req.session.buyerlocation;
//   const buyername = req.session.buyername;
//   const { rows: phoneCheck } = await db.query(
//     "SELECT * FROM buyer WHERE contact = $1",
//     [contact]
//   );

//   if (phoneCheck.length > 0) {
//     res.json({ success: false, message: "phone number already registered" });
//   } else {
//     await db.query(
//       "UPDATE buyer SET contact = $1 WHERE email = $2",
//       [contact, email]
//     );
//     req.session.buyer = {
//       contact,
//       email,
//       buyername,
//       buyerlocation,
//       buyerloggedIn: true
//     };
//     res.json({ success: true, buyer: req.session.buyer });
//   }
// });

// module.exports = router;
const express = require("express");
const router = express.Router();
const { db } = require("../config/conn");
const { OAuth2Client } = require("google-auth-library");
const axios = require("axios");

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

router.get("/", (req, res) => {
  const buyer = req.session?.buyer;
  if (buyer && (buyer.loggedIn || buyer.buyerloggedIn)) {
    return res.status(200).json({ success: true, buyer, loggedIn: true });
  }
  return res.status(401).json({ success: false, message: "You are not logged in" });
});

router.post("/googleSignin", async (req, res) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ success: false, message: "Missing token" });
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    const { rows: check } = await db.query(
      "SELECT * FROM buyer WHERE email = $1",
      [payload.email]
    );

    if (check.length === 0) {
      await db.query(
        "INSERT INTO buyer(email, buyername, imagelink) VALUES($1, $2, $3)",
        [payload.email, payload.name, payload.picture]
      );
      req.session.email = payload.email;
      req.session.buyername = payload.name;
      return res.status(200).json({ success: true, requiresPhone: true });
    }

    const row = check[0];
    if (row.contact?.trim()) {
      const buyerdata = {
        contact: row.contact,
        email: row.email,
        buyername: payload.name,
        buyerlocation: row.buyerlocation,
        loggedIn: true,
        buyerloggedIn: true,
      };
      req.session.buyer = buyerdata;
      return res.status(200).json({ success: true, buyer: buyerdata });
    }

    req.session.email = payload.email;
    req.session.buyername = payload.name;
    return res.status(200).json({ success: true, requiresPhone: true });
  } catch (error) {
    console.error(error);
    return res.status(401).json({ success: false, message: "Invalid Google token" });
  }
});

router.post("/location", async (req, res) => {
  try {
    const buyeremail = req.session?.email || req.session?.buyer?.email;
    if (!buyeremail) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { latitude, longitude } = req.body;
    const response = await axios.get(
      `https://eu1.locationiq.com/v1/reverse?key=${process.env.LOCATIONIQ_API_KEY}&lat=${latitude}&lon=${longitude}&format=json`
    );
    const buyerlocation = response.data?.display_name || "";

    await db.query(
      "UPDATE buyer SET latitude = $1, longitude = $2, buyerlocation = $3 WHERE email = $4",
      [latitude, longitude, buyerlocation, buyeremail]
    );

    req.session.buyerlocation = buyerlocation;
    if (req.session.buyer) {
      req.session.buyer.buyerlocation = buyerlocation;
    }

    return res.status(200).json({ success: true, buyerlocation });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to update location" });
  }
});

router.post("/phone", async (req, res) => {
  try {
    const email = req.session?.email || req.session?.buyer?.email;
    if (!email) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const contact = req.body.phone?.trim();
    if (!contact) {
      return res.status(400).json({ success: false, message: "Phone number is required" });
    }

    const { rows: phoneCheck } = await db.query(
      "SELECT buyerid FROM buyer WHERE contact = $1 AND email <> $2",
      [contact, email]
    );
    if (phoneCheck.length > 0) {
      return res.status(409).json({ success: false, message: "phone number already registered" });
    }

    await db.query(
      "UPDATE buyer SET contact = $1 WHERE email = $2",
      [contact, email]
    );

    const buyerdata = {
      contact,
      email,
      buyername: req.session.buyername || req.session.buyer?.buyername,
      buyerlocation: req.session.buyerlocation || req.session.buyer?.buyerlocation,
      loggedIn: true,
      buyerloggedIn: true,
    };
    req.session.buyer = buyerdata;

    return res.status(200).json({ success: true, buyer: buyerdata });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to save phone number" });
  }
});

module.exports = router;