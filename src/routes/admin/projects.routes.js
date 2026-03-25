const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const Project = require("../../../models/Project");
const Category = require("../../../models/Category");
const upload = require("../../../config/multer");
const { requireRole } = require("../../../middleware/auth");

// All project admin routes 
router.use(requireRole("ADMIN"));

function parseTags(tagsStr) {
  if (!tagsStr) return [];
  return tagsStr.split(",").map((t) => ({ name: t.trim() })).filter((t) => t.name.length > 0);
}

// GET /admin/projects
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find().populate("categoryId");
    res.render("admin/projects/index", { title: "Admin: Projects", projects });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /admin/projects/new
router.get("/new", async (req, res) => {
  try {
    const categories = await Category.find();
    res.render("admin/projects/new", { title: "New Project", categories, error: null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/projects
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { slug, title, description, isActive, categoryId, tags, tagline, stack } = req.body;
    const images = [];
    if (req.file) {
      images.push({ path: "/uploads/" + req.file.filename, filename: req.file.originalname });
    }
    await Project.create({
      slug, title, description, tagline,
      stack: stack ? stack.split(",").map((s) => s.trim()).filter(Boolean) : [],
      isActive: isActive === "true",
      categoryId,
      tags: parseTags(tags),
      featuredImage: images.length > 0 ? images[0].path : null,
      images,
    });
    res.redirect("/admin/projects");
  } catch (err) {
    const categories = await Category.find();
    res.render("admin/projects/new", { title: "New Project", categories, error: err.message });
  }
});

// GET /admin/projects/:id/edit
router.get("/:id/edit", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).render("404", { title: "404" });
    const categories = await Category.find();
    res.render("admin/projects/edit", { title: "Edit Project", project, categories, error: null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/projects/:id 
router.post("/:id", upload.single("image"), async (req, res) => {
  try {
    const { slug, title, description, isActive, categoryId, tags, tagline, stack } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).render("404", { title: "404" });

    if (req.file) {
      project.images.push({ path: "/uploads/" + req.file.filename, filename: req.file.originalname });
      // Auto-set featured if none set
      if (!project.featuredImage) project.featuredImage = "/uploads/" + req.file.filename;
    }

    project.slug = slug;
    project.title = title;
    project.description = description;
    project.tagline = tagline;
    project.stack = stack ? stack.split(",").map((s) => s.trim()).filter(Boolean) : [];
    project.isActive = isActive === "true";
    project.categoryId = categoryId;
    project.tags = parseTags(tags);
    await project.save();
    res.redirect("/admin/projects/" + req.params.id + "/edit");
  } catch (err) {
    const project = await Project.findById(req.params.id);
    const categories = await Category.find();
    res.render("admin/projects/edit", { title: "Edit Project", project, categories, error: err.message });
  }
});

// POST /admin/projects/:id/featured 
router.post("/:id/featured", async (req, res) => {
  try {
    await Project.findByIdAndUpdate(req.params.id, { featuredImage: req.body.imagePath });
    res.redirect("/admin/projects/" + req.params.id + "/edit");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /admin/projects/:id/images/:imageId
router.delete("/:id/images/:imageId", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    const img = project.images.id(req.params.imageId);
    if (!img) return res.status(404).json({ error: "Image not found" });

    // Delete file from disk
    const filePath = path.join(__dirname, "../../../public", img.path);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    if (project.featuredImage === img.path) project.featuredImage = null;
    project.images.pull(req.params.imageId);
    await project.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /admin/projects/:id
router.delete("/:id", async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
