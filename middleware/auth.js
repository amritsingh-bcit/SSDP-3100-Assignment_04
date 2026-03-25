/**
 * Auth middleware for A04.
 */

const ROLE_LEVELS = { USER: 1, MODERATOR: 2, ADMIN: 3 };

/**
 * Log an insufficient-privilege attempt to the console.
 */
function logPrivilegeViolation(req, requiredRole) {
  const ts = new Date().toISOString();
  const userId = req.user ? req.user._id : "anonymous";
  const role   = req.user ? req.user.role : "none";
  const ip     = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  console.warn(
    `[PRIV] ${ts} | user=${userId} role=${role} | required=${requiredRole} | ${req.method} ${req.originalUrl} | ip=${ip}`
  );
}

/**
 * Ensure user is logged in. If not, redirect to /auth/login.
 */
function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/auth/login");
}

/**
 * Factory: returns middleware that enforces a minimum role level.
 * Also enforces login (no need to stack requireAuth separately).
 * @param {"USER"|"MODERATOR"|"ADMIN"} requiredRole
 */
function requireRole(requiredRole) {
  return (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.redirect("/auth/login");
    }
    const userLevel     = ROLE_LEVELS[req.user.role]     || 0;
    const requiredLevel = ROLE_LEVELS[requiredRole]       || 99;

    if (userLevel >= requiredLevel) return next();

    logPrivilegeViolation(req, requiredRole);

    // API routes get JSON; HTML routes get a 403 page
    if (req.originalUrl.startsWith("/api/")) {
      return res.status(403).json({ error: "Insufficient privileges." });
    }
    res.status(403).render("403", { title: "403 Forbidden" });
  };
}

module.exports = { requireAuth, requireRole, logPrivilegeViolation };
