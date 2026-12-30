
// const express = require('express');
// const passport = require('passport');
// const router = express.Router();
// const { db } = require("../config/conn");
// const path = require("path");
// const fs = require("fs");
// const argon2 = require("argon2");
// const { encryption } = require("../config/utility");
// const { createClient } = require('@supabase/supabase-js');

// router.get(
//   '/google',
//   passport.authenticate('google', {
//     scope: ['profile', 'email', 'https://www.googleapis.com/auth/drive.file'],
//     accessType: "offline",
//     prompt: "consent"
//   })
// );

// router.get(
//   '/google/callback',
//   passport.authenticate('google', {
//     failureRedirect: `${process.env.FRONTEND_URL}/`,
//     session: true,
//   }),
//   async (req, res) => {
//     try {
//       const { sellername, sellerpic, accessToken, refreshToken, selleremail } = req.user;
//       req.session.sellername = sellername;
//       req.session.sellerpic = sellerpic;
//       req.session.accessToken = accessToken;
//       req.session.refreshToken = refreshToken;
//       req.session.selleremail = selleremail;

//       const encrypted_refreshtoken = encryption(refreshToken);

//       const { rows: redlistcheck } = await db.query(
//         "SELECT * FROM redlist WHERE email = $1",
//         [selleremail]
//       );
//       if (redlistcheck.length > 0) {
//         return res.send('This email cannot be registered');
//       }

//       const { rows: check } = await db.query(
//         "SELECT * FROM seller WHERE email = $1",
//         [selleremail]
//       );

//       if (check.length === 0) {
//         const values = [selleremail, sellername, sellerpic, encrypted_refreshtoken];
//         await db.query(
//           "INSERT INTO seller (email, sellername, sellerpic, refreshtoken) VALUES ($1, $2, $3, $4)",
//           values
//         );

//         return req.session.save(() => {
//           res.redirect(`${process.env.FRONTEND_URL}/idphoto`);
//         });
//       }

//       let redirectPath = '/storelogin';

//       if (!check[0].idcard) {
//         redirectPath = '/idphoto';
//       } else if (!check[0].selfie) {
//         redirectPath = '/selfie';
//       } else if (!check[0].latitude) {
//         redirectPath = '/location';
//       } else if (!check[0].shopkey) {
//         redirectPath = '/sellersignup';
//       }

//       return req.session.save(() => {
//         res.redirect(`${process.env.FRONTEND_URL}${redirectPath}`);
//       });
//     } catch (error) {
//       console.error('OAuth callback error:', error);
//       res.status(500).send("Something went wrong during Google login");
//     }
//   }
// );

// router.get('/logout', (req, res, next) => {
//   req.logout((err) => {
//     if (err) {
//       return next(err);
//     }
//     res.redirect(`${process.env.FRONTEND_URL}/`);
//   });
// });

// router.get('/current_user', (req, res) => {
//   if (req.user) {
//     res.send(req.user);
//   } else {
//     res.send({ message: 'Not authenticated' });
//   }
// });

// router.post('/idphoto', async (req, res) => {
//   try {
//     const supabase = createClient(
//       process.env.SUPABASE_URL,
//       process.env.SUPABASE_SERVICE_ROLE_KEY
//     );
//     const selleremail = req.session.selleremail;
//     if (!selleremail) {
//       return res.status(401).json({ error: 'Unauthorized: seller email not found ' });
//     }

//     const image = req.body.image;
//     if (!image || !image.startsWith('data:image/')) {
//       return res.status(400).json({ error: 'Invalid image format' });
//     }

//     const base64data = image.split(',').pop();
//     const imageBuffer = Buffer.from(base64data, 'base64');
//     const filename = `photo_${Date.now()}.png`;

//     const { error } = await supabase.storage
//       .from(process.env.SUPABASE_BUCKET)
//       .upload(`ids/${filename}`, imageBuffer, {
//         contentType: 'image/png',
//         upsert: false
//       });
//     if (error) {
//       console.error(error);
//       return res.status(500).json({ success: false, message: error });
//     }

//     const publicUrl = supabase.storage
//       .from(process.env.SUPABASE_BUCKET)
//       .getPublicUrl(`ids/${filename}`).data.publicUrl;

//     const sql = "UPDATE seller SET idcard = $1 WHERE email = $2";
//     await db.query(sql, [publicUrl, selleremail]);
//     res.status(200).json({
//       message: 'ID photo uploaded successfully',
//       redirectUrl: `${process.env.FRONTEND_URL}/selfie`
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error || 'Failed to upload image' });
//   }
// });

// router.post('/selfie', async (req, res) => {
//   try {
//     const supabase = createClient(
//       process.env.SUPABASE_URL,
//       process.env.SUPABASE_SERVICE_ROLE_KEY
//     );
//     const selleremail = req.session.selleremail;

//     if (!selleremail) {
//       return res.status(401).json({ error: 'Unauthorized: seller email not found in session' });
//     }
//     const image = req.body.image;
//     if (!image || !image.startsWith('data:image/')) {
//       return res.status(400).json({ error: 'Invalid image format' });
//     }

//     const base64data = image.split(',').pop();
//     const imageBuffer = Buffer.from(base64data, 'base64');
//     const filename = `photo_${Date.now()}.png`;
//     const { error } = await supabase.storage
//       .from(process.env.SUPABASE_BUCKET)
//       .upload(`selfies/${filename}`, imageBuffer, {
//         contentType: 'image/png',
//         upsert: false
//       });
//     if (error) {
//       console.error(error);
//       return res.status(500).json({ success: false, message: error });
//     }

//     const publicUrl = supabase.storage
//       .from(process.env.SUPABASE_BUCKET)
//       .getPublicUrl(`selfies/${filename}`).data.publicUrl;

//     const sql = "UPDATE seller SET selfie = $1 WHERE email = $2";
//     await db.query(sql, [publicUrl, selleremail]);
//     res.status(200).json({
//       message: 'photo uploaded successfully',
//       redirectUrl: `${process.env.FRONTEND_URL}/location`
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error || 'Failed to upload image' });
//   }
// });

// router.post("/location", async (req, res) => {
//   try {
//     const { latitude, longitude } = req.body;
//     const selleremail = req.session.selleremail;
//     const values = [latitude, longitude, selleremail];
//     await db.query(
//       "UPDATE seller SET latitude = $1, longitude = $2 WHERE email = $3",
//       values
//     );
//     return res.json({
//       success: true,
//       message: "location updated successfully",
//       redirect: `${process.env.FRONTEND_URL}/sellersignup`
//     });
//   } catch (error) {
//     res.status(500).json({ message: "error handling location data" });
//   }
// });

// router.post('/sellersignup', async (req, res) => {
//   try {
//     const { category, paymentoption, phone: contact, shopname, accesskey } = req.body;
//     const hkey = await argon2.hash(accesskey);
//     const code = Math.floor(Math.random() * 900) + 100;
//     const uniqueshopname = `${shopname}${code}`;
//     const complete = 1;
//     const verified = 0;
//     const selleremail = req.session.selleremail;
//     const values = [uniqueshopname, contact, category, hkey, complete, verified, paymentoption, selleremail];
//     const sql = "UPDATE seller SET shopname = $1, contact = $2, category = $3, shopkey = $4, complete = $5, verified = $6, paymentoption = $7 WHERE email = $8";
//     await db.query(sql, values);
//     res.json({
//       success: true,
//       message: "Shop login name will be emailed to you after your details are verified",
//       redirectUrl: "/storelogin"
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ success: false, message: "unknow error try again" });
//   }
// });

// router.post("/storelogin", async (req, res) => {
//   const { storename, storekey } = req.body;
//   try {
//     const { rows: result } = await db.query(
//       "SELECT * FROM shop WHERE shopname = $1",
//       [storename]
//     );

//     if (result.length !== 0) {
//       const hkey = result[0].shopkey;
//       const shopid = result[0].shopid;
//       const shopname = result[0].shopname;
//       const verify = await argon2.verify(hkey, storekey);
//       if (verify) {
//         req.session.loggedin = true;
//         req.session.shopid = shopid;
//         req.session.shopname = shopname;
//         res.json({ result, shopid, shopname });
//       } else {
//         res.status(400).json({ message: "incorrect store login info" });
//       }
//     } else {
//       res.status(400).json({ message: "incorrect store login info" });
//     }
//   } catch (error) {
//     return res.status(500).json({ message: "Error fetching store data" });
//   }
// });

// module.exports = router;

const express = require("express");
const passport = require("passport");
const router = express.Router();
const { db } = require("../config/conn");
const argon2 = require("argon2");
const { encryption } = require("../config/utility");
const { createClient } = require("@supabase/supabase-js");

const getSupabaseAdmin = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email", "https://www.googleapis.com/auth/drive.file"],
    accessType: "offline",
    prompt: "consent",
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.FRONTEND_URL}/`,
    session: true,
  }),
  async (req, res) => {
    try {
      const { sellername, sellerpic, accessToken, refreshToken, selleremail } = req.user;
      req.session.sellername = sellername;
      req.session.sellerpic = sellerpic;
      req.session.accessToken = accessToken;
      req.session.refreshToken = refreshToken;
      req.session.selleremail = selleremail;

      const { rows: redlistcheck } = await db.query(
        "SELECT 1 FROM redlist WHERE email = $1",
        [selleremail]
      );
      if (redlistcheck.length > 0) {
        return res.status(403).send("This email cannot be registered");
      }

      const { rows: check } = await db.query(
        "SELECT idcard, selfie, latitude, shopkey FROM seller WHERE email = $1",
        [selleremail]
      );

      if (check.length === 0) {
        const encrypted_refreshtoken = refreshToken ? encryption(refreshToken) : null;
        await db.query(
          "INSERT INTO seller (email, sellername, sellerpic, refreshtoken) VALUES ($1, $2, $3, $4)",
          [selleremail, sellername, sellerpic, encrypted_refreshtoken]
        );
        return req.session.save(() => res.redirect(`${process.env.FRONTEND_URL}/idphoto`));
      }

      if (refreshToken) {
        await db.query(
          "UPDATE seller SET refreshtoken = $1 WHERE email = $2",
          [encryption(refreshToken), selleremail]
        );
      }

      let redirectPath = "/storelogin";
      if (!check[0].idcard) redirectPath = "/idphoto";
      else if (!check[0].selfie) redirectPath = "/selfie";
      else if (!check[0].latitude) redirectPath = "/location";
      else if (!check[0].shopkey) redirectPath = "/sellersignup";

      return req.session.save(() =>
        res.redirect(`${process.env.FRONTEND_URL}${redirectPath}`)
      );
    } catch (error) {
      console.error("OAuth callback error:", error);
      return res.status(500).send("Something went wrong during Google login");
    }
  }
);

router.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    return res.redirect(`${process.env.FRONTEND_URL}/`);
  });
});

router.get("/current_user", (req, res) => {
  if (req.user) {
    return res.status(200).json(req.user);
  }
  return res.status(401).json({ message: "Not authenticated" });
});

router.post("/idphoto", async (req, res) => {
  try {
    const selleremail = req.session?.selleremail;
    if (!selleremail) {
      return res.status(401).json({ error: "Unauthorized: seller email not found" });
    }

    const image = req.body.image;
    if (!image || !image.startsWith("data:image/")) {
      return res.status(400).json({ error: "Invalid image format" });
    }

    const base64data = image.split(",").pop();
    const imageBuffer = Buffer.from(base64data, "base64");
    const filename = `photo_${Date.now()}.png`;

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .upload(`ids/${filename}`, imageBuffer, {
        contentType: "image/png",
        upsert: false,
      });
    if (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: "Failed to upload ID photo" });
    }

    const publicUrl = supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .getPublicUrl(`ids/${filename}`).data.publicUrl;

    await db.query("UPDATE seller SET idcard = $1 WHERE email = $2", [publicUrl, selleremail]);
    return res.status(200).json({
      message: "ID photo uploaded successfully",
      redirectUrl: `${process.env.FRONTEND_URL}/selfie`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to upload image" });
  }
});

router.post("/selfie", async (req, res) => {
  try {
    const selleremail = req.session?.selleremail;
    if (!selleremail) {
      return res.status(401).json({ error: "Unauthorized: seller email not found in session" });
    }

    const image = req.body.image;
    if (!image || !image.startsWith("data:image/")) {
      return res.status(400).json({ error: "Invalid image format" });
    }

    const base64data = image.split(",").pop();
    const imageBuffer = Buffer.from(base64data, "base64");
    const filename = `photo_${Date.now()}.png`;

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .upload(`selfies/${filename}`, imageBuffer, {
        contentType: "image/png",
        upsert: false,
      });
    if (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: "Failed to upload selfie" });
    }

    const publicUrl = supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .getPublicUrl(`selfies/${filename}`).data.publicUrl;

    await db.query("UPDATE seller SET selfie = $1 WHERE email = $2", [publicUrl, selleremail]);
    return res.status(200).json({
      message: "photo uploaded successfully",
      redirectUrl: `${process.env.FRONTEND_URL}/location`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to upload image" });
  }
});

router.post("/location", async (req, res) => {
  try {
    const selleremail = req.session?.selleremail;
    if (!selleremail) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { latitude, longitude } = req.body;
    await db.query(
      "UPDATE seller SET latitude = $1, longitude = $2 WHERE email = $3",
      [latitude, longitude, selleremail]
    );

    return res.json({
      success: true,
      message: "location updated successfully",
      redirect: `${process.env.FRONTEND_URL}/sellersignup`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "error handling location data" });
  }
});

router.post("/sellersignup", async (req, res) => {
  try {
    const selleremail = req.session?.selleremail;
    if (!selleremail) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { category, paymentoption, phone: contact, shopname, accesskey } = req.body;
    if (!shopname || !accesskey) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const hkey = await argon2.hash(accesskey);
    const code = Math.floor(Math.random() * 900) + 100;
    const uniqueshopname = `${shopname}${code}`;

    await db.query(
      `UPDATE seller
       SET shopname = $1, contact = $2, category = $3, shopkey = $4,
           complete = 1, verified = 0, paymentoption = $5
       WHERE email = $6`,
      [uniqueshopname, contact, category, hkey, paymentoption, selleremail]
    );

    return res.json({
      success: true,
      message: "Shop login name will be emailed to you after your details are verified",
      redirectUrl: "/storelogin",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "unknown error try again" });
  }
});

router.post("/storelogin", async (req, res) => {
  const { storename, storekey } = req.body;
  try {
    const { rows: result } = await db.query(
      "SELECT shopid, shopname, shopkey, sellerid, paymentoption, category FROM shop WHERE shopname = $1",
      [storename]
    );

    if (result.length === 0) {
      return res.status(400).json({ message: "incorrect store login info" });
    }

    const verify = await argon2.verify(result[0].shopkey, storekey);
    if (!verify) {
      return res.status(400).json({ message: "incorrect store login info" });
    }

    const { shopid, shopname, sellerid, paymentoption, category } = result[0];
    req.session.loggedin = true;
    req.session.shoplogin = true;
    req.session.shopid = shopid;
    req.session.shopname = shopname;
    req.session.shop = { shopid, shopname, sellerid, paymentoption, category };

    return res.status(200).json({ success: true, shopid, shopname });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error fetching store data" });
  }
});

module.exports = router;