require("dotenv").config({path:"../"});
const{google} = require("googleapis");
const {db}= require("./conn");

const deleteDriveImage= async(fileIds,auth)=>{
const drive = google.drive({ version: "v3", auth });

try{
await Promise.all(
    fileIds.map((id)=>drive.files.delete({fileId: id}))
)
}catch(error){
    console.error("Error deleting images", error)
}
}

module.exports=deleteDriveImage