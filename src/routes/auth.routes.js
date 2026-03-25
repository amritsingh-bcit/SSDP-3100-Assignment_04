const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const passport = require("../../config/passport");
const User = require("../../models/User");

// GET /auth/login
router.get("/login", (req, res) => {
  if (req.isAuthenticated()) return res.redirect("/");
  const error = req.session.authError || null;
  delete req.session.authError;
  res.render("auth/login", { title: "Login", error });
});

// POST /auth/login
router.post("/login", (req, res, next) => {
  passport.authenticate("local", async (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.session.authError = info?.message || "Invalid credentials.";
      return res.redirect("/auth/login");
    }
    req.logIn(user, async (err) => {
      if (err) return next(err);
      // Update lastLogin
      await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });
      res.redirect("/");
    });
  })(req, res, next);
});

// POST /auth/logout
router.post("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect("/auth/login");
  });
});

// GET /auth/register
router.get("/register", (req, res) => {
  if (req.isAuthenticated()) return res.redirect("/");
  res.render("auth/register", { title: "Register", error: null });
});

// POST /auth/register
router.post("/register", async (req, res) => {
  try {
    const { email, nickname, password } = req.body;

    if (!email || !nickname || !password) {
      return res.render("auth/register", {
        title: "Register",
        error: "All fields are required.",
      });
    }
    if (password.length < 6) {
      return res.render("auth/register", {
        title: "Register",
        error: "Password must be at least 6 characters.",
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.render("auth/register", {
        title: "Register",
        error: "An account with that email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: email.toLowerCase(),
      nickname,
      passwordHash,
      role: "USER", 
    });

    // Auto-login after registration
    req.logIn(user, (err) => {
      if (err) return res.redirect("/auth/login");
      res.redirect("/");
    });
  } catch (err) {
    res.render("auth/register", { title: "Register", error: err.message });
  }
});

module.exports = router;
