// const cloudinary = require("./cloudinary");
// const deleteAllImagesInFolder = async(folderpath)=>{
//     const chunkArray=(arr,size=100)=>
//         Array.from({length:Math.ceil(arr.length/size)},(_,i)=>
//             arr.slice(i*size,i*size+size)
//     );
//     try{
//         let publicIds =[]
//         let nextCursor = null;

//    do{
//     const result = await cloudinary.api.resources({
//         type:'upload',
//         prefix: `${folderpath}/`,
//         max_results:500,
//         next_cursor:nextCursor,
//     });

//     const ids = result.resources.map((res)=>res.public_id);
//     publicIds = publicIds.concat(ids);
//     nextCursor = result.next_cursor;
    
//    }while(nextCursor);

//    if(publicIds.length ===0){
//     console.log("No images found in the folder..");
//     return;
//    }

//     const chunks = chunkArray(publicIds, 100);

//     for (const chunk of chunks) {
//      const delResult = await cloudinary.api.delete_resources(chunk, {invalidate:true});
//     console.log("Deleted batch:", delResult);
//     }

//    await cloudinary.api.delete_folder(folderpath);
//    console.log(`Folder '${folderpath}' deleted`);
//    return true;

// } catch(error){
//     console.error(error)
//     return false
//    }

// }



// const deleteImages=async(public_id)=>{
//     try{
//     const ids = Array.isArray(public_id) ? public_id : [public_id];

//     const result = await cloudinary.api.delete_resources(ids, {invalidate: true});

//     return result

//     }catch(error){
//         console.error("Error deleting images",error)
//         throw error
//     }

// } 

// module.exports={
//     deleteAllImagesInFolder,
//     deleteImages
// } ;

const cloudinary = require("./cloudinary");

const deleteAllImagesInFolder = async (folderpath) => {
  if (!folderpath || typeof folderpath !== "string") {
    return { success: false, deletedCount: 0, folderDeleted: false, error: "Invalid folderpath" };
  }

  const chunkArray = (arr, size = 100) =>
    Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
      arr.slice(i * size, i * size + size)
    );

  let publicIds = [];
  let nextCursor = null;

  try {
    do {
      const result = await cloudinary.api.resources({
        type: "upload",
        prefix: `${folderpath}/`,
        max_results: 500,
        next_cursor: nextCursor,
      });

      const ids = (result.resources || []).map((res) => res.public_id);
      publicIds = publicIds.concat(ids);
      nextCursor = result.next_cursor;
    } while (nextCursor);

    if (publicIds.length === 0) {
      return { success: true, deletedCount: 0, folderDeleted: false };
    }

    const chunks = chunkArray(publicIds, 100);
    for (const chunk of chunks) {
      await cloudinary.api.delete_resources(chunk, { invalidate: false });
    }
  } catch (error) {
    console.error("Error deleting images in folder:", error);
    return { success: false, deletedCount: 0, folderDeleted: false, error: error.message };
  }

  let folderDeleted = false;
  try {
    await cloudinary.api.delete_folder(folderpath);
    folderDeleted = true;
  } catch (error) {
    console.error(`Folder '${folderpath}' could not be deleted:`, error);
  }

  return { success: true, deletedCount: publicIds.length, folderDeleted };
};

const deleteImages = async (public_id, { invalidate = false } = {}) => {
  const ids = (Array.isArray(public_id) ? public_id : [public_id]).filter(Boolean);
  if (ids.length === 0) {
    return { deleted: {} };
  }

  try {
    return await cloudinary.api.delete_resources(ids, { invalidate });
  } catch (error) {
    console.error("Error deleting images", error);
    throw error;
  }
};

module.exports = {
  deleteAllImagesInFolder,
  deleteImages,
};