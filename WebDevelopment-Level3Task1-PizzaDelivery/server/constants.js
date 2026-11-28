// Values saved once, so the rest of the code has no hardcoded numbers
module.exports = {
  DEFAULT_PORT: 5000,

  ROLE_USER: "user",
  ROLE_ADMIN: "admin",

  CATEGORIES: ["base", "sauce", "cheese", "vegetable"],
  ORDER_STATUSES: ["Order Received", "In Kitchen", "Sent to Delivery"],
  PAYMENT_PENDING: "pending",
  PAYMENT_PAID: "paid",
  PAYMENT_MODE_MOCK: "mock",

  MIN_PASSWORD_LENGTH: 8,
  SALT_ROUNDS: 10,
  EMAIL_PATTERN: /^\S+@\S+\.\S+$/,

  TOKEN_BYTES: 32,
  VERIFY_TOKEN_HOURS: 24,
  RESET_TOKEN_HOURS: 1,
  MS_PER_HOUR: 60 * 60 * 1000,

  DEFAULT_THRESHOLD: 10,
  DEFAULT_CRON: "*/5 * * * *",
  SECURE_SMTP_PORT: 465,

  CURRENCY: "INR",
  PAISE_PER_RUPEE: 100
};
