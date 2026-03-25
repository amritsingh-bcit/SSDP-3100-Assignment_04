
function injectLocals(req, res, next) {
  res.locals.currentUser = req.user || null;
  next();
}

module.exports = injectLocals;
