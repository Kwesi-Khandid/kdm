const { google } = require("googleapis");

const deleteDriveImage = async (fileIds, auth) => {
  if (!auth) {
    return { success: false, deleted: [], failed: [], error: "Missing auth client" };
  }

  const ids = (Array.isArray(fileIds) ? fileIds : [fileIds]).filter(Boolean);
  if (ids.length === 0) {
    return { success: true, deleted: [], failed: [] };
  }

  const drive = google.drive({ version: "v3", auth });

  const results = await Promise.allSettled(
    ids.map((fileId) => drive.files.delete({ fileId }))
  );

  const deleted = [];
  const failed = [];

  results.forEach((result, index) => {
    const fileId = ids[index];
    if (result.status === "fulfilled") {
      deleted.push(fileId);
    } else {
      console.error(`Error deleting Drive image ${fileId}:`, result.reason);
      failed.push({ fileId, error: result.reason?.message || String(result.reason) });
    }
  });

  return {
    success: failed.length === 0,
    deleted,
    failed,
  };
};

module.exports = deleteDriveImage;