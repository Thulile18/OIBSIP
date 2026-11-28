const mongoose = require("mongoose");

// A ready-made pizza shown on the dashboard
const varietySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  base: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
  sauce: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
  cheese: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
  vegetables: [{ type: mongoose.Schema.Types.ObjectId, ref: "Item" }]
});

module.exports = mongoose.model("Variety", varietySchema);
