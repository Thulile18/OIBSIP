require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Item = require("./models/Item");
const Variety = require("./models/Variety");
const { ROLE_ADMIN, SALT_ROUNDS } = require("./constants");

// Each row is: name, category, price, stock, limit for the low stock email
const ITEMS = [
  ["Classic Hand Tossed", "base", 120, 50, 20],
  ["Thin Crust", "base", 110, 50, 20],
  ["Cheese Burst", "base", 170, 50, 20],
  ["Whole Wheat", "base", 130, 50, 20],
  ["Gluten Free", "base", 180, 50, 20],

  ["Tomato Classic", "sauce", 20, 40, 10],
  ["Spicy Arrabbiata", "sauce", 25, 40, 10],
  ["Smoky BBQ", "sauce", 25, 40, 10],
  ["Basil Pesto", "sauce", 30, 40, 10],
  ["White Garlic", "sauce", 30, 40, 10],

  ["Mozzarella", "cheese", 40, 40, 10],
  ["Cheddar", "cheese", 45, 40, 10],
  ["Parmesan", "cheese", 50, 40, 10],
  ["Vegan Cheese", "cheese", 60, 40, 10],

  ["Onion", "vegetable", 15, 30, 10],
  ["Capsicum", "vegetable", 15, 30, 10],
  ["Mushroom", "vegetable", 25, 30, 10],
  ["Black Olives", "vegetable", 25, 30, 10],
  ["Sweet Corn", "vegetable", 20, 30, 10],
  ["Tomato", "vegetable", 15, 30, 10],
  ["Jalapeno", "vegetable", 20, 30, 10],
  ["Spinach", "vegetable", 20, 30, 10]
];

// Each row is: name, description, base, sauce, cheese, vegetables
const VARIETIES = [
  ["Margherita", "The classic: tomato, mozzarella and a little basil feel.",
    "Classic Hand Tossed", "Tomato Classic", "Mozzarella", ["Tomato"]],
  ["Veggie Delight", "A crunchy mix of fresh vegetables on a thin base.",
    "Thin Crust", "Tomato Classic", "Mozzarella", ["Onion", "Capsicum", "Mushroom", "Sweet Corn"]],
  ["Spicy Farmhouse", "Cheese burst crust with a spicy sauce and jalapenos.",
    "Cheese Burst", "Spicy Arrabbiata", "Cheddar", ["Jalapeno", "Onion", "Black Olives"]],
  ["Garden Pesto", "Whole wheat base with pesto, parmesan and greens.",
    "Whole Wheat", "Basil Pesto", "Parmesan", ["Spinach", "Mushroom", "Tomato"]]
];

async function seed() {
  if (!process.env.MONGO_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.log("Please set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in your .env file.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);

  // 1. The admin account
  const adminEmail = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    await User.create({
      name: "Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, SALT_ROUNDS),
      role: ROLE_ADMIN,
      isVerified: true
    });
    console.log("Admin created: " + adminEmail);
  } else {
    console.log("Admin already exists: " + adminEmail);
  }

  // 2. The inventory and the ready-made pizzas (only when the database is empty)
  const itemCount = await Item.countDocuments();

  if (itemCount === 0) {
    const itemDocuments = [];
    for (let i = 0; i < ITEMS.length; i++) {
      itemDocuments.push({
        name: ITEMS[i][0],
        category: ITEMS[i][1],
        price: ITEMS[i][2],
        stock: ITEMS[i][3],
        threshold: ITEMS[i][4]
      });
    }
    const createdItems = await Item.insertMany(itemDocuments);

    // A quick way to find an item by its name
    const byName = {};
    for (let i = 0; i < createdItems.length; i++) {
      byName[createdItems[i].name] = createdItems[i]._id;
    }

    for (let i = 0; i < VARIETIES.length; i++) {
      const row = VARIETIES[i];

      const vegetableIds = [];
      for (let j = 0; j < row[5].length; j++) {
        vegetableIds.push(byName[row[5][j]]);
      }

      await Variety.create({
        name: row[0],
        description: row[1],
        base: byName[row[2]],
        sauce: byName[row[3]],
        cheese: byName[row[4]],
        vegetables: vegetableIds
      });
    }

    console.log("Created " + createdItems.length + " inventory items and " + VARIETIES.length + " pizzas.");
  } else {
    console.log("Inventory already exists, nothing added.");
  }

  await mongoose.disconnect();
}

seed().catch(function (error) {
  console.log(error);
  process.exit(1);
});
