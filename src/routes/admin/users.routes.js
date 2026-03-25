const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const User = require("../../../models/User");
const { requireRole } = require("../../../middleware/auth");

// All user admin routes
router.use(requireRole("ADMIN"));

// GET /admin/users
router.get("/", async (req, res) => {
  try {
    const users = await User.find().sort({ role: 1, email: 1 });
    res.render("admin/users/index", { title: "Admin: Users", users, message: req.query.message || null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /admin/users/new
router.get("/new", (req, res) => {
  res.render("admin/users/new", { title: "New User", error: null });
});

// POST /admin/users — admin creates a user (can assign any role)
router.post("/", async (req, res) => {
  try {
    const { email, nickname, password, role } = req.body;
    if (!email || !nickname || !password) {
      return res.render("admin/users/new", { title: "New User", error: "All fields are required." });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.render("admin/users/new", { title: "New User", error: "Email already in use." });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ email: email.toLowerCase(), nickname, passwordHash, role: role || "USER" });
    res.redirect("/admin/users");
  } catch (err) {
    res.render("admin/users/new", { title: "New User", error: err.message });
  }
});

// GET /admin/users/:id/edit
router.get("/:id/edit", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).render("404", { title: "404" });
    res.render("admin/users/edit", { title: "Edit User", user, error: null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/users/:id — update role
router.post("/:id", async (req, res) => {
  try {
    const { nickname, role, password } = req.body;
    const updates = { nickname, role };
    if (password && password.length >= 6) {
      updates.passwordHash = await bcrypt.hash(password, 12);
    }
    await User.findByIdAndUpdate(req.params.id, updates);
    res.redirect("/admin/users");
  } catch (err) {
    const user = await User.findById(req.params.id);
    res.render("admin/users/edit", { title: "Edit User", user, error: err.message });
  }
});

// DELETE /admin/users/:id 
router.delete("/:id", async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ error: "You cannot delete your own account." });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
