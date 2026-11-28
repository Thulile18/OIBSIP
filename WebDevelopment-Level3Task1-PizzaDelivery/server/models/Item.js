const mongoose = require("mongoose");
const { CATEGORIES, DEFAULT_THRESHOLD } = require("../constants");

// One inventory item: a base, a sauce, a cheese or a vegetable
const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, enum: CATEGORIES, required: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  threshold: { type: Number, required: true, min: 0, default: DEFAULT_THRESHOLD },
  lowStockNotified: { type: Boolean, default: false }
});

module.exports = mongoose.model("Item", itemSchema);
