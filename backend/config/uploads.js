// const{google} = require("googleapis");
// const{db} = require("./conn");
// const{encryption,decryption} = require("./utility");
// const cloudinaryUpload = require("./cloudinary");
// const { file } = require("googleapis/build/src/apis/file");
// const {Readable} = require('stream');
// const { version } = require("os");
// const sharp = require("sharp");
// const { resolve } = require("path");
// const { rejects } = require("assert");
// const { error } = require("console");

// const createDrive = async(req,res,next)=>{
//     try{
//     const shopid = req.session.shop.shopid;
//     const sellerid = req.session.shop.sellerid;
//     const shopname = req.session.shop.shopname;
    
//     const [rows] = await db.query("SELECT * FROM seller WHERE sellerid= $1", [sellerid]);
//             if (rows.length === 0) {
//                 throw new Error("seller not found");
//             }

//             const storedrefreshToken = rows[0]?.refreshToken;
//             if (!storedrefreshToken) {
//                 throw new Error("Missing refresh token");
//             }
//             const email = rows[0]?.email;
//             const oauth2client = new google.auth.OAuth2(
//             process.env.GOOGLE_CLIENT_ID,
//             process.env.GOOGLE_CLIENT_SECRET,
//             process.env.REDIRECT_URI );
        
//             const decryptrefreshToken = decryption(storedrefreshToken)
//             oauth2client.setCredentials({ refresh_token: decryptrefreshToken });
//             // const { token } = await oauth2client.getAccessToken();

//             // Network retry
//             const maxRetries = 100;
//             const delay = ms => new Promise(res => setTimeout(res, ms));
//                 let token;
//                 let lastError;
//                 for (let i = 0; i < maxRetries; i++) {
//                 try {
//                     const response = await oauth2client.getAccessToken();

//                     // Check if response and token exist
//                     if (response?.token) {
//                     token = response.token;
//                     break; // Success!
//                     } else {
//                     throw new Error('No token returned from Google');
//                     }

//                 } catch (err) {
//                     lastError = err;
//                     const errorCode = err?.code || err?.cause?.code || 'UNKNOWN';
//                     const errorMsg = err?.message || JSON.stringify(err);

//                     console.error(`Retry ${i + 1} failed [${errorCode}]:`, errorMsg);

//                     if (i < maxRetries - 1) {
//                     await delay(1000 * (i + 1)); // Exponential backoff
//                     } else {
//                     console.error("All retries exhausted. Failing...");
//                     throw lastError; // Final error
//                     }
//                 }
//                 }

//             //updating database with new refrshtoken
//             const credentials = oauth2client.credentials;
//             if (credentials.refresh_token) {
//                 const encrypt_refreshtoken = encryption(credentials.refresh_token);
//                 await db.query("UPDATE seller SET refreshToken = ? WHERE email = ?", [encrypt_refreshtoken, email]);
//             }   

//             const drive = google.drive({ version: 'v3', auth: oauth2client });
//             const[fid] = await db.query("SELECT folderid FROM shop WHERE shopid = ?",[shopid]);
//             const folderid = fid[0]?.folderid
//             if(!folderid){throw new Error("Missing Google Drive Folder")}

//             req.drive = drive;
//             req.folderid = folderid;
//             req.shopname = shopname;
//             req.shopid = shopid;
//             req.sellerid =sellerid;
//             req.cloudinaryfolder = `shops/${shopname}`;
//             next();

//     }catch(error){
//         console.error("Drive middleware error" , error);
//         return res.json({success: false});
//     }

// }



// const saveImage = async(files,folderid,drive,shopname)=>{
//     const uploadedfilelinks = [];

//     for(const file of files){
//     const uniquefilename = `${shopname}_photo_${Math.random().toString(36).substring(2,9)}_${Date.now()}`

//     const buffer = file.buffer;
//     const avifbuffer = await sharp(buffer)
//     .resize({width:1200, height:1200, fit:'inside'})
//     .avif({quality:50})
//     .toBuffer();

//     const fullRes = await drive.files.create({
//         requestBody:{
//             name:`${uniquefilename}_full.jpg`,
//             parents : [folderid],
//         },
//         media:{
//             mimeType: 'image/jpeg',
//             body:Readable.from(avifbuffer)
//         },
//         fields: 'id, webViewLink'
//     });
//     // const imageid = res.data.id;
//      await drive.permissions.create({
//       fileId : fullRes.data.id,
//       requestBody: {
//         role: 'reader',
//         type: 'anyone',
//       },
//     });

//     uploadedfilelinks.push({
//         imageid : fullRes.data.id,
//     })

//     }

//     return uploadedfilelinks;
// }


// const UploadToCloudinary = async(files,cloudinaryfolder,shopname)=>{
//     const cloudinaryIds= [];
//     for(const file of files){
//     const uniquefilename = `${shopname}_photo_${Math.random().toString(36).substring(2,9)}_${Date.now()}`

//     const buffer = file.buffer;
//     const avifbuffer = await sharp(buffer)
//     .resize({width:1200, height:1200, fit:'inside'})
//     .avif({quality:50})
//     .toBuffer();

//    const uploadPromise=  new Promise((resolve,reject)=>{
//         const stream = cloudinaryUpload.uploader.upload_stream({
//             folder: cloudinaryfolder,
//             public_id:uniquefilename,
//             resource_type:"image",
//             // format: "avif",
//         },
//         (error, result) => {
//           if (error) return reject(error);
//           resolve(result);
//         }
//     );

//     Readable.from(avifbuffer).pipe(stream);

//     });

//     try{
//     const result = await uploadPromise;
//     cloudinaryIds.push({
//     public_id : result.public_id,
//     secure_url: result.secure_url,
//     });
//     }catch(err){
//         console.error("A file upload failed", err)
//     }

//     }

//     return cloudinaryIds;

// }

// module.exports={
// createDrive,
// saveImage,
// UploadToCloudinary
// }

const { google } = require("googleapis");
const { db } = require("./conn");
const { encryption, decryption } = require("./utility");
const cloudinaryUpload = require("./cloudinary");
const { Readable } = require("stream");
const sharp = require("sharp");

const extractRows = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.rows)) return result.rows;
  throw new Error("Unexpected database query result shape");
};

const toAvifBuffer = (buffer) =>
  sharp(buffer)
    .resize({ width: 1200, height: 1200, fit: "inside" })
    .avif({ quality: 50 })
    .toBuffer();

const isInvalidGrantError = (err) => {
  const status = err?.code || err?.response?.status || err?.cause?.code;
  const oauthError = err?.response?.data?.error || err?.cause?.message;
  return status === 400 || oauthError === "invalid_grant";
};

const createDrive = async (req, res, next) => {
  try {
    const shop = req.session?.shop;
    if (!shop?.shopid || !shop?.sellerid || !shop?.shopname) {
      return res.status(401).json({ success: false, message: "Shop session missing" });
    }

    const { shopid, sellerid, shopname } = shop;

    const sellerResult = await db.query(
      "SELECT email, refreshtoken FROM seller WHERE sellerid = $1",
      [sellerid]
    );
    const rows = extractRows(sellerResult);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Seller not found" });
    }

    const storedrefreshToken = rows[0]?.refreshtoken ?? rows[0]?.refreshToken;
    if (!storedrefreshToken) {
      return res.status(400).json({ success: false, message: "Missing refresh token" });
    }

    const email = rows[0]?.email;
    const oauth2client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.REDIRECT_URI
    );

    oauth2client.setCredentials({ refresh_token: decryption(storedrefreshToken) });

    const maxRetries = 5;
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    let lastError;

    for (let i = 0; i < maxRetries; i++) {
      try {
        const response = await oauth2client.getAccessToken();
        if (response?.token) {
          break;
        }
        throw new Error("No token returned from Google");
      } catch (err) {
        lastError = err;
        if (isInvalidGrantError(err)) {
          console.error("Google OAuth refresh token invalid/revoked:", err?.message || err);
          return res.status(401).json({
            success: false,
            requiresReauth: true,
            message: "Google Drive authorization expired. Please reconnect your Google account.",
          });
        }

        const errorCode = err?.code || err?.cause?.code || "UNKNOWN";
        console.error(`Retry ${i + 1} failed [${errorCode}]:`, err?.message || err);
        if (i < maxRetries - 1) {
          const jitter = Math.floor(Math.random() * 250);
          await delay(1000 * (i + 1) + jitter);
        } else {
          throw lastError;
        }
      }
    }

    const credentials = oauth2client.credentials;
    if (credentials.refresh_token) {
      const encrypt_refreshtoken = encryption(credentials.refresh_token);
      await db.query(
        "UPDATE seller SET refreshtoken = $1 WHERE email = $2",
        [encrypt_refreshtoken, email]
      );
    }

    const drive = google.drive({ version: "v3", auth: oauth2client });
    const folderResult = await db.query(
      "SELECT folderid FROM shop WHERE shopid = $1",
      [shopid]
    );
    const folderRows = extractRows(folderResult);
    const folderid = folderRows[0]?.folderid;
    if (!folderid) {
      return res.status(400).json({ success: false, message: "Missing Google Drive Folder" });
    }

    req.drive = drive;
    req.folderid = folderid;
    req.shopname = shopname;
    req.shopid = shopid;
    req.sellerid = sellerid;
    req.cloudinaryfolder = `shops/${shopname}`;
    return next();
  } catch (error) {
    console.error("Drive middleware error", error);
    return res.status(500).json({ success: false, message: "Drive initialization failed" });
  }
};

const saveImage = async (files, folderid, drive, shopname) => {
  const uploadedfilelinks = [];

  for (const file of files || []) {
    const uniquefilename = `${shopname}_photo_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const avifbuffer = await toAvifBuffer(file.buffer);

    const fullRes = await drive.files.create({
      requestBody: {
        name: `${uniquefilename}_full.avif`,
        parents: [folderid],
      },
      media: {
        mimeType: "image/avif",
        body: Readable.from(avifbuffer),
      },
      fields: "id, webViewLink",
    });

    await drive.permissions.create({
      fileId: fullRes.data.id,
      requestBody: {
        role: "reader",
        type: "anyone",
      },
    });

    uploadedfilelinks.push({ imageid: fullRes.data.id });
  }

  return uploadedfilelinks;
};

const UploadToCloudinary = async (files, cloudinaryfolder, shopname) => {
  const cloudinaryIds = [];

  for (const file of files || []) {
    const uniquefilename = `${shopname}_photo_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const avifbuffer = await toAvifBuffer(file.buffer);

    const uploadPromise = new Promise((resolve, reject) => {
      let settled = false;
      const done = (fn, val) => {
        if (!settled) {
          settled = true;
          fn(val);
        }
      };

      const stream = cloudinaryUpload.uploader.upload_stream(
        {
          folder: cloudinaryfolder,
          public_id: uniquefilename,
          resource_type: "image",
        },
        (error, result) => {
          if (error) return done(reject, error);
          done(resolve, result);
        }
      );

      stream.on("error", (err) => done(reject, err));
      const source = Readable.from(avifbuffer);
      source.on("error", (err) => done(reject, err));
      source.pipe(stream);
    });

    try {
      const result = await uploadPromise;
      cloudinaryIds.push({
        public_id: result.public_id,
        secure_url: result.secure_url,
      });
    } catch (err) {
      console.error("A file upload failed", err);
    }
  }

  return cloudinaryIds;
};

module.exports = {
  createDrive,
  saveImage,
  UploadToCloudinary,
};