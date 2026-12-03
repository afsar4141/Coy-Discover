// Express 4 doesn't catch rejected promises; forward them to the error handler.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
