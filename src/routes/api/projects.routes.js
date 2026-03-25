const express = require("express");
const router = express.Router();
const Project = require("../../../models/Project");
const Category = require("../../../models/Category");
const { buildProjectFilter } = require("../../../services/projectFilters");

// GET /api/projects 
router.get("/", async (req, res) => {
  try {
    const filter = { isActive: true, ...buildProjectFilter(req.query) };
    const projects = await Project.find(filter).populate("categoryId");
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/category/:slug 
router.get("/category/:slug", async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) return res.status(404).json({ error: "Category not found" });

    const filter = {
      isActive: true,
      ...buildProjectFilter({ ...req.query, categoryId: category._id }),
    };
    const projects = await Project.find(filter).populate("categoryId");
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/:id
router.get("/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate("categoryId");
    if (!project) return res.status(404).json({ error: "Not Found" });
    res.json(project);
  } catch (err) {
    res.status(404).json({ error: "Not Found" });
  }
});

module.exports = router;
