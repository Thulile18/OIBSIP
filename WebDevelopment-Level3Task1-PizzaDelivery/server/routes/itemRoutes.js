const express = require("express");
const Item = require("../models/Item");
const Variety = require("../models/Variety");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Returns a number, or null when the value is not a number of 0 or more
function toNonNegativeNumber(value) {
  const number = Number(value);
  if (value === "" || value === null || !Number.isFinite(number) || number < 0) {
    return null;
  }
  return number;
}

// ---------- For customers: the options in the pizza builder ----------
// Customers only see if an item is in stock, not how many are left
router.get("/items", protect, async (req, res) => {
  const items = await Item.find().sort({ category: 1, name: 1 });

  const result = items.map(function (item) {
    return {
      _id: item._id,
      name: item.name,
      category: item.category,
      price: item.price,
      inStock: item.stock > 0
    };
  });

  res.json(result);
});

// ---------- For customers: the ready-made pizzas ----------
router.get("/varieties", protect, async (req, res) => {
  const varieties = await Variety.find().populate("base sauce cheese vegetables");

  const result = varieties.map(function (variety) {
    const parts = [variety.base, variety.sauce, variety.cheese].concat(variety.vegetables);

    let price = 0;
    let available = true;
    const ingredients = [];

    for (let i = 0; i < parts.length; i++) {
      price += parts[i].price;
      ingredients.push(parts[i].name);
      if (parts[i].stock < 1) {
        available = false;
      }
    }

    const vegetableIds = variety.vegetables.map(function (vegetable) {
      return vegetable._id;
    });

    return {
      _id: variety._id,
      name: variety.name,
      description: variety.description,
      baseId: variety.base._id,
      sauceId: variety.sauce._id,
      cheeseId: variety.cheese._id,
      vegetableIds: vegetableIds,
      ingredients: ingredients,
      price: price,
      available: available
    };
  });

  res.json(result);
});

// ---------- For the admin: the full inventory ----------
router.get("/inventory", protect, adminOnly, async (req, res) => {
  const items = await Item.find().sort({ category: 1, name: 1 });
  res.json(items);
});

// ---------- For the admin: change stock, threshold or price by hand ----------
router.patch("/inventory/:id", protect, adminOnly, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ message: "Item not found." });
  }

  const fields = ["stock", "threshold", "price"];
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i];

    if (req.body[field] !== undefined) {
      const number = toNonNegativeNumber(req.body[field]);
      if (number === null) {
        return res.status(400).json({ message: "Please enter a number of 0 or more for " + field + "." });
      }
      item[field] = number;
    }
  }

  // When the stock is back above the limit, allow a new low stock email later
  if (item.stock >= item.threshold) {
    item.lowStockNotified = false;
  }

  await item.save();
  res.json(item);
});

module.exports = router;
