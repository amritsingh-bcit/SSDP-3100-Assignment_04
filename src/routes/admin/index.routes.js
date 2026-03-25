const express = require("express");
const router = express.Router();
const { requireRole } = require("../../../middleware/auth");

// GET /admin 
router.get("/", requireRole("MODERATOR"), (req, res) => {
  res.render("admin/index", { title: "Admin Dashboard" });
});

module.exports = router;
