const cron = require("node-cron");
const Item = require("../models/Item");
const sendEmail = require("../utils/sendEmail");
const { DEFAULT_CRON } = require("../constants");

// Emails the admin when items are below their limit.
// Each item only triggers one email until it has been restocked.
async function checkLowStock() {
  const lowItems = await Item.find({
    $expr: { $lt: ["$stock", "$threshold"] },
    lowStockNotified: false
  });

  if (lowItems.length > 0) {
    let text = "These inventory items are running low:\n\n";
    for (let i = 0; i < lowItems.length; i++) {
      const item = lowItems[i];
      text += "- " + item.name + " (" + item.category + "): " + item.stock +
        " left, the limit is " + item.threshold + "\n";
    }

    await sendEmail(process.env.ADMIN_EMAIL, "Low stock alert", text);

    for (let i = 0; i < lowItems.length; i++) {
      lowItems[i].lowStockNotified = true;
      await lowItems[i].save();
    }
  }

  // Items that were restocked can send an email again later
  await Item.updateMany(
    { $expr: { $gte: ["$stock", "$threshold"] }, lowStockNotified: true },
    { lowStockNotified: false }
  );
}

function startStockJob() {
  const schedule = process.env.CRON_SCHEDULE || DEFAULT_CRON;

  cron.schedule(schedule, function () {
    checkLowStock().catch(function (error) {
      console.log("Stock check failed:", error.message);
    });
  });

  console.log("Stock check scheduled: " + schedule);
}

module.exports = { startStockJob, checkLowStock };
