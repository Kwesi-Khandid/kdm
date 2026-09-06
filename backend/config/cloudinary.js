require("dotenv").config({path:"../"});
const cloudinary = require("cloudinary").v2;

cloudinary.config({
    cloud_name: process.env.Cloud_name,
    api_key:process.env.Cloudinary_API_key,
    api_secret:process.env.Cloudinary_API_secret
});

module.exports = cloudinary;
