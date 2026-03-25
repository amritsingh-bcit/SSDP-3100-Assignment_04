const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema({ name: String }, { _id: false });

const imageSchema = new mongoose.Schema({
  path:     { type: String, required: true }, 
  filename: { type: String },                 
}, { _id: true });

const projectSchema = new mongoose.Schema({
  slug:          { type: String, required: true, unique: true },
  title:         { type: String, required: true },
  description:   { type: String, required: true },
  isActive:      { type: Boolean, required: true, default: true },
  tags:          [tagSchema],
  categoryId:    { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  tagline:       { type: String },
  stack:         [{ type: String }],
  // A04 image fields
  featuredImage: { type: String, default: null }, 
  images:        [imageSchema],                 
});

module.exports = mongoose.model("Project", projectSchema);
