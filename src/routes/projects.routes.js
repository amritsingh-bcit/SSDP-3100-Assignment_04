const express = require("express");
const router = express.Router();
const Project = require("../../models/Project");
const Category = require("../../models/Category");
const { buildProjectFilter } = require("../../services/projectFilters");

// GET /projects  
router.get("/", async (req, res) => {
  try {
    const filter = { isActive: true, ...buildProjectFilter(req.query) };
    const projects = await Project.find(filter).populate("categoryId");
    const categories = await Category.find();
    res.render("projects/index", {
      title: "Projects",
      projects,
      categories,
      query: req.query,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("404", { title: "Error" });
  }
});

// GET /projects/category/:slug
router.get("/category/:slug", async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) return res.status(404).render("404", { title: "404" });

    const filter = {
      isActive: true,
      ...buildProjectFilter({ ...req.query, categoryId: category._id }),
    };
    const projects = await Project.find(filter).populate("categoryId");
    const categories = await Category.find();
    res.render("projects/index", {
      title: `${category.name} Projects`,
      projects,
      categories,
      query: req.query,
      activeCategory: category,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("404", { title: "Error" });
  }
});

// GET /projects/:slug 
router.get("/:slug", async (req, res) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug }).populate("categoryId");
    if (!project) return res.status(404).render("404", { title: "404" });

    // Other active projects
    const otherProjects = await Project.find({
      isActive: true,
      slug: { $ne: project.slug },
    });

    res.render("projects/detail", {
      project,
      otherProjects,
      layout: "layouts/layout-sidebar",
      title: project.title,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("404", { title: "Error" });
  }
});

module.exports = router;
