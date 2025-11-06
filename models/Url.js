// models/Url.js
const mongoose = require("mongoose");
const { nanoid } = require("nanoid");

const UrlSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  originalUrl: {
    type: String,
    required: true,
    trim: true,
  },
  shortCode: {
    type: String,
    unique: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// 🔹 Automatically generate a short code before saving if not present
UrlSchema.pre("save", function (next) {
  if (!this.shortCode) {
    this.shortCode = nanoid(6); // 6-char unique ID
  }
  next();
});

module.exports = mongoose.model("Url", UrlSchema);
