const express = require("express");
const router = express.Router();
const Contact = require("../../models/Contact");

// GET /contact
router.get("/", (req, res) => {
  res.render("contact/index", { title: "Contact", success: null, error: null });
});

// POST /contact
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;
    await Contact.create({ name, email, message, postedDate: new Date() });
    res.render("contact/index", {
      title: "Contact",
      success: `Thanks, ${name}! Your message has been sent.`,
      error: null,
    });
  } catch (err) {
    console.error("Contact save error:", err);
    res.render("contact/index", {
      title: "Contact",
      success: null,
      error: "Something went wrong. Please try again.",
    });
  }
});

module.exports = router;
