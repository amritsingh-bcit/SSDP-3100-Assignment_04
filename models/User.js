const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  nickname:     { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },
  role:         { type: String, required: true, enum: ["USER", "MODERATOR", "ADMIN"], default: "USER" },
  lastLogin:    { type: Date },
});

module.exports = mongoose.model("User", userSchema);
