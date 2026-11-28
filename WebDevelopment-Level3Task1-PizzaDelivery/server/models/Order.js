const mongoose = require("mongoose");
const { ORDER_STATUSES, PAYMENT_PENDING, PAYMENT_PAID } = require("../constants");

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        item: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
        name: String,
        category: String,
        price: Number
      }
    ],
    totalPrice: { type: Number, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: ORDER_STATUSES[0] },
    paymentStatus: { type: String, enum: [PAYMENT_PENDING, PAYMENT_PAID], default: PAYMENT_PENDING },
    razorpayOrderId: String,
    razorpayPaymentId: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
