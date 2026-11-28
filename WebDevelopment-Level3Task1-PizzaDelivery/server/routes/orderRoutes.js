const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const Item = require("../models/Item");
const Order = require("../models/Order");
const { protect, adminOnly, userOnly } = require("../middleware/auth");
const {
  ORDER_STATUSES,
  PAYMENT_PAID,
  PAYMENT_MODE_MOCK,
  CURRENCY,
  PAISE_PER_RUPEE
} = require("../constants");

const router = express.Router();

// Finds an item in a list by id and checks that it is the right category
function pick(found, id, category) {
  for (let i = 0; i < found.length; i++) {
    if (String(found[i]._id) === String(id) && found[i].category === category) {
      return found[i];
    }
  }
  return null;
}

// Checks what the customer chose and gets the real items from the database.
// Prices always come from the database, never from the browser.
async function buildSelection(body) {
  const { baseId, sauceId, cheeseId, vegetableIds } = body;

  if (!baseId || !sauceId || !cheeseId) {
    return { error: "Please choose a base, a sauce and a cheese." };
  }

  // Remove repeated vegetables
  const uniqueVegetableIds = [];
  const sentVegetables = Array.isArray(vegetableIds) ? vegetableIds : [];
  for (let i = 0; i < sentVegetables.length; i++) {
    if (!uniqueVegetableIds.includes(sentVegetables[i])) {
      uniqueVegetableIds.push(sentVegetables[i]);
    }
  }

  const allIds = [baseId, sauceId, cheeseId].concat(uniqueVegetableIds);

  let found;
  try {
    found = await Item.find({ _id: { $in: allIds } });
  } catch (error) {
    return { error: "Your choices are not valid." };
  }

  const base = pick(found, baseId, "base");
  const sauce = pick(found, sauceId, "sauce");
  const cheese = pick(found, cheeseId, "cheese");
  if (!base || !sauce || !cheese) {
    return { error: "Your choices are not valid." };
  }

  const chosen = [base, sauce, cheese];
  for (let i = 0; i < uniqueVegetableIds.length; i++) {
    const vegetable = pick(found, uniqueVegetableIds[i], "vegetable");
    if (!vegetable) {
      return { error: "Your choices are not valid." };
    }
    chosen.push(vegetable);
  }

  return { items: chosen };
}

// Marks the order as paid and takes the ingredients out of the stock
async function markPaid(order, paymentId) {
  order.paymentStatus = PAYMENT_PAID;
  order.status = ORDER_STATUSES[0];
  if (paymentId) {
    order.razorpayPaymentId = paymentId;
  }
  await order.save();

  for (let i = 0; i < order.items.length; i++) {
    // Only reduce the stock when there is still some left
    await Item.updateOne(
      { _id: order.items[i].item, stock: { $gt: 0 } },
      { $inc: { stock: -1 } }
    );
  }
}

// ---------- Step 1 of paying: create the order ----------
router.post("/checkout", protect, userOnly, async (req, res) => {
  const selection = await buildSelection(req.body);
  if (selection.error) {
    return res.status(400).json({ message: selection.error });
  }

  let total = 0;
  const orderItems = [];
  for (let i = 0; i < selection.items.length; i++) {
    const item = selection.items[i];

    if (item.stock < 1) {
      return res.status(409).json({ message: item.name + " is out of stock. Please choose something else." });
    }

    total += item.price;
    orderItems.push({ item: item._id, name: item.name, category: item.category, price: item.price });
  }

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    totalPrice: total
  });

  // Mock mode: no Razorpay needed
  if (process.env.PAYMENT_MODE === PAYMENT_MODE_MOCK) {
    return res.status(201).json({ orderId: order._id, amount: total, mock: true });
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });

  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(total * PAISE_PER_RUPEE),
    currency: CURRENCY,
    receipt: String(order._id)
  });

  order.razorpayOrderId = razorpayOrder.id;
  await order.save();

  res.status(201).json({
    orderId: order._id,
    amount: total,
    currency: CURRENCY,
    razorpayOrderId: razorpayOrder.id,
    keyId: process.env.RAZORPAY_KEY_ID,
    mock: false
  });
});

// ---------- Step 2 of paying: check the Razorpay payment ----------
router.post("/verify-payment", protect, userOnly, async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) {
    return res.status(404).json({ message: "Order not found." });
  }

  if (order.paymentStatus === PAYMENT_PAID) {
    return res.json(order);
  }

  if (order.razorpayOrderId !== razorpay_order_id) {
    return res.status(400).json({ message: "Payment could not be verified." });
  }

  // Razorpay signs "orderId|paymentId" with our secret key
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({ message: "Payment could not be verified." });
  }

  await markPaid(order, razorpay_payment_id);
  res.json(order);
});

// ---------- Mock payment (only when PAYMENT_MODE is mock) ----------
router.post("/:id/mock-pay", protect, userOnly, async (req, res) => {
  if (process.env.PAYMENT_MODE !== PAYMENT_MODE_MOCK) {
    return res.status(403).json({ message: "Mock payment is switched off." });
  }

  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    return res.status(404).json({ message: "Order not found." });
  }

  if (order.paymentStatus !== PAYMENT_PAID) {
    await markPaid(order, "mock_payment");
  }
  res.json(order);
});

// ---------- Customer: my orders (the dashboard checks this every few seconds) ----------
router.get("/my", protect, userOnly, async (req, res) => {
  const orders = await Order.find({ user: req.user._id, paymentStatus: PAYMENT_PAID }).sort({ createdAt: -1 });
  res.json(orders);
});

// ---------- Admin: all paid orders ----------
router.get("/", protect, adminOnly, async (req, res) => {
  const orders = await Order.find({ paymentStatus: PAYMENT_PAID })
    .populate("user", "name email")
    .sort({ createdAt: -1 });
  res.json(orders);
});

// ---------- Admin: change the status of an order ----------
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  const { status } = req.body;

  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: "That is not a valid status." });
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: "Order not found." });
  }

  order.status = status;
  await order.save();
  res.json(order);
});

module.exports = router;
