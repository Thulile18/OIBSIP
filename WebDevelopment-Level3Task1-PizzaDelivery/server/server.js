require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");
const orderRoutes = require("./routes/orderRoutes");
const { startStockJob } = require("./jobs/stockJob");
const { DEFAULT_PORT } = require("./constants");

// Stop early if the important settings are missing
if (!process.env.MONGO_URI || !process.env.JWT_SECRET || !process.env.JWT_EXPIRES || !process.env.CLIENT_URL) {
  console.log("Please create a .env file (copy .env.example) and fill in MONGO_URI, JWT_SECRET, JWT_EXPIRES and CLIENT_URL.");
  process.exit(1);
}

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/", function (req, res) {
  res.json({ message: "Pizza app API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api", itemRoutes);
app.use("/api/orders", orderRoutes);

// Catches any error that was not handled above
app.use(function (error, req, res, next) {
  console.log(error);
  res.status(500).json({ message: "Something went wrong on the server." });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  startStockJob();

  const port = process.env.PORT || DEFAULT_PORT;
  app.listen(port, function () {
    console.log("Server running on port " + port);
  });
}

start();
