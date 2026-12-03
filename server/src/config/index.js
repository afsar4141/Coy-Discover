const path = require("path");

module.exports = {
  port: Number(process.env.PORT) || 4000,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  dataFile: process.env.DATA_FILE || path.join(__dirname, "..", "..", "data", "db.json"),
  // No auth in this assignment: a single logged-in user.
  currentUserId: "me",
  feedDefaultLimit: 20,
  feedMaxLimit: 50,
  sessionTtlDays: 7,
  maxPhotoLength: 200_000, // chars of base64 data URL (~150 KB)
};
