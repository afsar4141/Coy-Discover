const path = require("path");

// Allowed browser origins. CORS_ORIGIN on Render can add more (comma-separated).
const DEFAULT_ORIGINS = "http://localhost:5173,https://coy-discover-mu.vercel.app";

const listedOrigins = (process.env.CORS_ORIGIN || DEFAULT_ORIGINS)
  .split(",")
  .map((o) => o.trim().replace(/^["']|["']$/g, "").replace(/\/$/, ""))
  .filter(Boolean);

module.exports = {
  port: Number(process.env.PORT) || 4000,
  // Listed origins, plus every Vercel address for this project
  // (coy-discover.vercel.app, coy-discover-mu.vercel.app, coy-discover-rg7c.vercel.app, ...).
  corsOrigin: [...listedOrigins, /^https:\/\/coy-discover(-[a-z0-9-]+)?\.vercel\.app$/],
  dataFile: process.env.DATA_FILE || path.join(__dirname, "..", "..", "data", "db.json"),
  // No auth in this assignment: a single logged-in user.
  currentUserId: "me",
  feedDefaultLimit: 20,
  feedMaxLimit: 50,
  sessionTtlDays: 7,
  maxPhotoLength: 200_000, // chars of base64 data URL (~150 KB)
};