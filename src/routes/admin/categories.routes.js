const express = require("express");
const router = express.Router();
const Category = require("../../../models/Category");
const Project = require("../../../models/Project");
const { requireRole } = require("../../../middleware/auth");

// All category admin routes
router.use(requireRole("ADMIN"));

// GET /admin/categories
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find();
    const counts = await Project.aggregate([
      { $group: { _id: "$categoryId", count: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => { countMap[c._id.toString()] = c.count; });
    const categoriesWithCount = categories.map((cat) => ({
      ...cat.toObject(),
      projectCount: countMap[cat._id.toString()] || 0,
    }));
    res.render("admin/categories/index", {
      title: "Admin: Categories",
      categories: categoriesWithCount,
      message: req.query.message || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/new", (req, res) => {
  res.render("admin/categories/new", { title: "New Category", error: null });
});

router.post("/", async (req, res) => {
  try {
    await Category.create(req.body);
    res.redirect("/admin/categories");
  } catch (err) {
    res.render("admin/categories/new", { title: "New Category", error: err.message });
  }
});

router.get("/:id/edit", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).render("404", { title: "404" });
    res.render("admin/categories/edit", { title: "Edit Category", category, error: null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/:id", async (req, res) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, req.body);
    res.redirect("/admin/categories");
  } catch (err) {
    const category = await Category.findById(req.params.id);
    res.render("admin/categories/edit", { title: "Edit Category", category, error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const count = await Project.countDocuments({ categoryId: req.params.id });
    if (count > 0) {
      return res.status(400).json({
        error: `Cannot delete: ${count} project(s) still reference this category.`,
      });
    }
    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
