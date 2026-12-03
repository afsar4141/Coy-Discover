const express = require("express");
const cors = require("cors");
const { createDiscoveryService } = require("./services/discoveryService");
const createDiscoverRouter = require("./routes/discoverRoutes");
const { createAuthService } = require("./services/authService");
const createAuthRouter = require("./routes/authRoutes");
const createRequireAuth = require("./middleware/requireAuth");
const { errorHandler, notFound } = require("./middleware/errorHandler");

function createApp({ store, config }) {
  const app = express();
  const service = createDiscoveryService(store, config);
  const router = createDiscoverRouter(service);
  const authService = createAuthService(store, config);
  const authRouter = createAuthRouter(authService, createRequireAuth(authService));

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: "1mb" })); // profile photos arrive as small base64 images

  app.get("/health", (_req, res) => res.json({ ok: true }));
  // Served at /feed, /swipe, /matches (as specified) and under /api for the dev proxy.
  app.use("/api", authRouter);
  app.use("/api", router);
  app.use("/", authRouter);
  app.use("/", router);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
