const express = require("express");

function createDiscoverRouter(service) {
  const router = express.Router();

  router.get("/feed", (req, res) => {
    res.json({ data: service.getFeed({ limit: req.query.limit }) });
  });

  router.post("/swipe", (req, res) => {
    res.json(service.swipe(req.body || {}));
  });

  router.get("/matches", (_req, res) => {
    res.json({ data: service.getMatches() });
  });

  return router;
}

module.exports = createDiscoverRouter;
