// const express = require('express');
// const router = express.Router();
// const {db}= require("../config/conn");
// const { adsense_v1_4 } = require('googleapis');


// router.get('/buyerorders', async (req, res) => {
//   return res.status(400).json({ success: false, message: 'buyeremail is required' });
// });

// router.get('/buyerorders/:buyeremail', async (req, res) => {
//   try {
//     const buyeremail = req.params.buyeremail;
//     const { rows: getbuyerId } = await db.query(
//       'SELECT buyerid FROM buyer WHERE email = $1',
//       [buyeremail]
//     );

//     if (getbuyerId.length === 0) {
//       return res.json({ success: true, orders: [] });
//     }

//     const buyerid = getbuyerId[0].buyerid;
//     const { rows: getorders } = await db.query(
//       `SELECT o.orderid, o.quantity, o.orderstatus, o.shopid,
//               i.cloudinary, i.itemname, i.itemprice
//        FROM orders o
//        JOIN item i ON o.itemid = i.itemid
//        WHERE o.buyerid = $1`,
//       [buyerid]
//     );

//     res.json({ success: true, orders: getorders });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ success: false, message: 'error getting orders' });
//   }
// });

// router.delete('/buyerorders/:orderid', async (req, res) => {
//   try {
//     const orderid = Number(req.params.orderid);
//     if (!Number.isInteger(orderid) || orderid <= 0) {
//       return res.status(400).json({ success: false, message: 'invalid orderid' });
//     }

//     const result = await db.query('DELETE FROM orders WHERE orderid = $1', [orderid]);
//     res.status(200).json({ success: true, deleted: result.rowCount });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ success: false, message: 'failed to delete order' });
//   }
// });

// router.post('/review', async (req, res) => {
//   const { email, shopid } = req.query;
//   const message = req.body?.review;

//   try {
//     if (!message || message.trim() === '') {
//       return res.status(400).json({ success: false, message: 'review is empty' });
//     }

//     const shopIdNum = Number(shopid);
//     if (!Number.isInteger(shopIdNum) || shopIdNum <= 0) {
//       return res.status(400).json({ success: false, message: 'invalid shopid' });
//     }

//     const { rows: buyer } = await db.query(
//       'SELECT buyerid FROM buyer WHERE email = $1',
//       [email]
//     );
//     if (buyer.length === 0) {
//       return res.status(404).json({ success: false, message: 'buyer not found' });
//     }

//     const buyerid = buyer[0].buyerid;
//     await db.query(
//       'INSERT INTO review(buyerid, shopid, review) VALUES ($1, $2, $3)',
//       [buyerid, shopIdNum, message]
//     );

//     res.status(200).json({ success: true });
//   } catch (error) {
//     console.error('Error posting review', error);
//     res.status(500).json({ success: false, message: 'error occured' });
//   }
// });

// router.post('/placeorder', async (req, res) => {
//   try {
//     const cartItems = req.body.filterCart;
//     const buyeremail = req.body.buyeremail;

//     if (!Array.isArray(cartItems) || cartItems.length === 0) {
//       return res.status(400).json({ success: false, message: 'cart is empty' });
//     }

//     const { rows: check } = await db.query(
//       'SELECT buyerid FROM buyer WHERE email = $1',
//       [buyeremail]
//     );
//     if (check.length === 0) {
//       return res.status(404).json({ success: false, message: 'buyer do not exist' });
//     }

//     const buyerid = check[0].buyerid;
//     const values = [];

//     const placeholder = cartItems
//       .map((item, index) => {
//         const baseIndex = index * 4;
//         values.push(item.shopid, item.quantity, item.id, buyerid);
//         return `($${baseIndex + 1}, $${baseIndex + 2}, $${baseIndex + 3}, $${baseIndex + 4})`;
//       })
//       .join(', ');

//     const query = `INSERT INTO orders(shopid, quantity, itemid, buyerid) VALUES ${placeholder}`;
//     await db.query(query, values);

//     res.status(201).json({ success: true, message: 'order placed successfully' });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ success: false, message: 'failed to place order' });
//   }
// });

// router.get('/:shopid', async (req, res) => {
//   const rawShopId = req.params?.shopid;
//   if (!/^\d+$/.test(rawShopId)) {
//     return res.status(400).json({ error: 'Invalid shopid' });
//   }

//   const shopid = Number(rawShopId);
//   try {
//     const { rows: items } = await db.query('SELECT * FROM item WHERE shopid = $1', [shopid]);
//     const { rows: shopinfo } = await db.query('SELECT * FROM shop WHERE shopid = $1', [shopid]);

//     if (shopinfo.length === 0) {
//       return res.status(404).json({ error: 'no record found' });
//     }

//     res.json({ items, shopinfo });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Something went wrong' });
//   }
// });

// module.exports = router;
const express = require("express");
const router = express.Router();
const { db } = require("../config/conn");

const requireBuyerSession = (req, res, next) => {
  const email = req.session?.buyer?.email || req.session?.email;
  if (!email) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  req.buyerEmail = email;
  return next();
};

const isPositiveInt = (value) => Number.isInteger(Number(value)) && Number(value) > 0;

router.get("/buyerorders", (req, res) => {
  return res.status(400).json({ success: false, message: "buyeremail is required" });
});

router.get("/buyerorders/:buyeremail", requireBuyerSession, async (req, res) => {
  try {
    const buyeremail = decodeURIComponent(req.params.buyeremail).trim().toLowerCase();
    const sessionEmail = String(req.buyerEmail).trim().toLowerCase();

    if (buyeremail !== sessionEmail) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const { rows: orders } = await db.query(
      `SELECT o.orderid, o.quantity, o.orderstatus, o.shopid,
              i.cloudinary, i.itemname, i.itemprice
       FROM orders o
       JOIN buyer b ON o.buyerid = b.buyerid
       JOIN item i ON o.itemid = i.itemid
       WHERE LOWER(b.email) = $1
       ORDER BY o.orderid DESC`,
      [buyeremail]
    );

    return res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("Error getting buyer orders:", error);
    return res.status(500).json({ success: false, message: "error getting orders" });
  }
});

router.delete("/buyerorders/:orderid", requireBuyerSession, async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.orderid) || !isPositiveInt(req.params.orderid)) {
      return res.status(400).json({ success: false, message: "invalid orderid" });
    }
    const orderid = Number(req.params.orderid);

    const result = await db.query(
      `DELETE FROM orders o
       USING buyer b
       WHERE o.buyerid = b.buyerid
         AND o.orderid = $1
         AND LOWER(b.email) = LOWER($2)`,
      [orderid, req.buyerEmail]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: "order not found" });
    }

    return res.status(200).json({ success: true, deleted: result.rowCount });
  } catch (error) {
    console.error("Error deleting buyer order:", error);
    return res.status(500).json({ success: false, message: "failed to delete order" });
  }
});

router.post("/review", requireBuyerSession, async (req, res) => {
  const shopid = Number(req.query.shopid);
  const message = typeof req.body?.review === "string" ? req.body.review.trim() : "";

  try {
    if (!message) {
      return res.status(400).json({ success: false, message: "review is empty" });
    }
    if (!Number.isInteger(shopid) || shopid <= 0) {
      return res.status(400).json({ success: false, message: "invalid shopid" });
    }

    const { rows: buyer } = await db.query(
      "SELECT buyerid FROM buyer WHERE LOWER(email) = LOWER($1)",
      [req.buyerEmail]
    );
    if (buyer.length === 0) {
      return res.status(404).json({ success: false, message: "buyer not found" });
    }

    const { rows: shop } = await db.query(
      "SELECT shopid FROM shop WHERE shopid = $1",
      [shopid]
    );
    if (shop.length === 0) {
      return res.status(404).json({ success: false, message: "shop not found" });
    }

    await db.query(
      "INSERT INTO review(buyerid, shopid, review) VALUES ($1, $2, $3)",
      [buyer[0].buyerid, shopid, message]
    );

    return res.status(201).json({ success: true });
  } catch (error) {
    console.error("Error posting review:", error);
    return res.status(500).json({ success: false, message: "error occured" });
  }
});

router.post("/placeorder", async (req, res) => {
  const cartItems = req.body?.filterCart;
  const rawEmail = req.session?.buyer?.email || req.session?.email || req.body?.buyeremail;
  const buyeremail = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

  if (!buyeremail) {
    return res.status(401).json({ success: false, message: "buyeremail is required" });
  }

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return res.status(400).json({ success: false, message: "cart is empty" });
  }

  const normalizedItems = [];
  for (const item of cartItems) {
    const shopid = Number(item?.shopid);
    const quantity = Number(item?.quantity);
    const itemid = Number(item?.id ?? item?.itemid);
    if (
      !Number.isInteger(shopid) || shopid <= 0 ||
      !Number.isInteger(quantity) || quantity <= 0 ||
      !Number.isInteger(itemid) || itemid <= 0
    ) {
      return res.status(400).json({ success: false, message: "invalid cart item" });
    }
    normalizedItems.push({ shopid, quantity, itemid });
  }

  const client = await db.connect();
  let inTx = false;

  try {
    const { rows: check } = await client.query(
      "SELECT buyerid FROM buyer WHERE LOWER(email) = $1",
      [buyeremail]
    );
    if (check.length === 0) {
      return res.status(404).json({ success: false, message: "buyer do not exist" });
    }

    const buyerid = check[0].buyerid;
    const values = [];
    const placeholders = normalizedItems.map((item, index) => {
      const baseIndex = index * 4;
      values.push(item.shopid, item.quantity, item.itemid, buyerid);
      return `($${baseIndex + 1}, $${baseIndex + 2}, $${baseIndex + 3}, $${baseIndex + 4})`;
    });

    await client.query("BEGIN");
    inTx = true;
    await client.query(
      `INSERT INTO orders(shopid, quantity, itemid, buyerid) VALUES ${placeholders.join(", ")}`,
      values
    );
    await client.query("COMMIT");
    inTx = false;

    return res.status(201).json({ success: true, message: "order placed successfully" });
  } catch (error) {
    if (inTx) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackErr) {
        console.error("Rollback failed:", rollbackErr);
      }
    }
    console.error("Error placing order:", error);
    return res.status(500).json({ success: false, message: "failed to place order" });
  } finally {
    client.release();
  }
});

router.get("/:shopid", async (req, res) => {
  const rawShopId = req.params?.shopid ?? "";
  if (!/^\d+$/.test(rawShopId)) {
    return res.status(400).json({ success: false, message: "Invalid shopid" });
  }

  const shopid = Number(rawShopId);
  try {
    const [itemsRes, shopRes] = await Promise.all([
      db.query("SELECT * FROM item WHERE shopid = $1", [shopid]),
      db.query("SELECT * FROM shop WHERE shopid = $1", [shopid]),
    ]);

    if (shopRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "no record found" });
    }

    return res.status(200).json({
      success: true,
      items: itemsRes.rows,
      shopinfo: shopRes.rows,
    });
  } catch (err) {
    console.error("Error loading shop items:", err);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
});

module.exports = router;