const { initDatabase } = require("../db");
const { getConfig } = require("../config");
const { createNotifier } = require("../integrations/notifier");
const { generateMonthlyCoupon } = require("../services/coupon/generateMonthlyCoupon");

async function main() {
  const config = getConfig();
  const { sequelize, models } = await initDatabase({ storage: config.dbStorage });

  try {
    const firstPlan = await models.PricePlan.findOne();
    if (!firstPlan) {
      throw new Error("No PricePlan found. Run `npm run seed:demo` first.");
    }

    const coupon = await generateMonthlyCoupon({
      models,
      notifier: createNotifier(config),
      pricePlanId: firstPlan.id,
    });

    console.log(JSON.stringify(coupon, null, 2));
  } finally {
    await sequelize.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
