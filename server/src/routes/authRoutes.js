const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");

function createAuthRouter(authService, requireAuth) {
  const router = express.Router();

  router.post("/auth/signup", asyncHandler(async (req, res) => {
    res.status(201).json(await authService.signup(req.body));
  }));

  router.post("/auth/login", asyncHandler(async (req, res) => {
    res.json(await authService.login(req.body));
  }));

  router.post("/auth/logout", requireAuth, (req, res) => {
    authService.logout(req.token);
    res.status(204).end();
  });

  router.get("/auth/me", requireAuth, (req, res) => {
    res.json({ user: req.user });
  });

  return router;
}

module.exports = createAuthRouter;
