const AppError = require("../errors/AppError");

/** Reads `Authorization: Bearer <token>`; sets req.user and req.token. */
function createRequireAuth(authService) {
  return (req, _res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    const user = authService.authenticate(token);
    if (!user) return next(new AppError(401, "Please log in"));
    req.user = user;
    req.token = token;
    next();
  };
}

module.exports = createRequireAuth;
