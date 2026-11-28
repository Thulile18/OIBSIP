import { CURRENCY_SYMBOL, LOCALE, DATE_OPTIONS, SHORT_ID_LENGTH } from "./constants";

export function formatMoney(amount) {
  return CURRENCY_SYMBOL + amount;
}

export function formatDate(dateString) {
  return new Date(dateString).toLocaleString(LOCALE, DATE_OPTIONS);
}

// The last few characters of an id, for showing "Order #a1b2c3"
export function shortId(id) {
  return String(id).slice(-SHORT_ID_LENGTH);
}
