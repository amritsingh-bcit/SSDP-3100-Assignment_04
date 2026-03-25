const express = require("express");
const router = express.Router();
const Contact = require("../../../models/Contact");
const { requireRole, logPrivilegeViolation } = require("../../../middleware/auth");

// GET /admin/contacts 
router.get("/", requireRole("MODERATOR"), async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ postedDate: -1 });
    res.render("admin/contacts/index", { title: "Admin: Contacts", contacts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /admin/contacts/:id/read
router.patch("/:id/read", requireRole("MODERATOR"), async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ error: "Not found" });
    contact.isRead = !contact.isRead;
    await contact.save();
    res.json({ success: true, isRead: contact.isRead });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /admin/contacts/:id 
router.delete("/:id", requireRole("MODERATOR"), async (req, res) => {
  if (req.user.role !== "ADMIN") {
    logPrivilegeViolation(req, "ADMIN");
    return res.status(403).json({ error: "Only ADMINs can delete contact submissions." });
  }
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
