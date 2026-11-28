export const APP_NAME = "PizzaHub";
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const TOKEN_KEY = "pizza-token";
export const USER_KEY = "pizza-user";
export const POLL_INTERVAL = 5000;
export const MS_PER_SECOND = 1000;
export const ROLE_USER = "user";
export const ROLE_ADMIN = "admin";
export const MIN_PASSWORD_LENGTH = 8;
export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
export const CURRENCY_SYMBOL = "₹";
export const PAISE_PER_RUPEE = 100;
export const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
export const THEME_COLOR = "#c62828";
export const SHORT_ID_LENGTH = 6;
export const LOCALE = "en-GB";
export const DATE_OPTIONS = {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit"
};

export const ORDER_STATUSES = ["Order Received", "In Kitchen", "Sent to Delivery"];

// The 4 steps of the pizza builder
export const BUILDER_STEPS = [
  { category: "base", title: "Choose your pizza base", multiple: false },
  { category: "sauce", title: "Choose your sauce", multiple: false },
  { category: "cheese", title: "Choose your cheese", multiple: false },
  { category: "vegetable", title: "Choose your vegetables", multiple: true }
];

// Used to group the inventory on the admin page
export const CATEGORIES = [
  { key: "base", label: "Pizza Bases" },
  { key: "sauce", label: "Sauces" },
  { key: "cheese", label: "Cheeses" },
  { key: "vegetable", label: "Vegetables" }
];
