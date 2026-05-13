const { addMonths, endOfMonth, startOfMonth } = require("../../utils/dateRange");
const { generateRandomCode } = require("../../utils/randomCode");

async function generateMonthlyCoupon(options) {
  const {
    models,
    notifier,
    baseDate = new Date(),
    pricePlanId,
    codeGenerator = () => generateRandomCode("MONTHLY"),
  } = options;
  const { Coupon, PricePlan } = models;

  const plan = await PricePlan.findByPk(pricePlanId);
  if (!plan) {
    throw new Error(`PricePlan ${pricePlanId} not found`);
  }

  const startAt = startOfMonth(baseDate);
  const endAt = endOfMonth(addMonths(startAt, 1));
  let attempts = 0;
  let created = false;
  let createdCoupon = null;

  while (!created && attempts < 20) {
    const code = codeGenerator();
    const [coupon, wasCreated] = await Coupon.findOrCreate({
      where: { code },
      defaults: {
        name: code,
        code,
        startAt,
        endAt,
        usageMode: "monthly",
        isUsed: false,
        pricePlanId,
      },
    });

    createdCoupon = coupon;
    created = wasCreated;
    attempts += 1;
  }

  if (!created || !createdCoupon) {
    throw new Error("Unable to generate a unique monthly coupon");
  }

  const result = createdCoupon.get({ plain: true });
  await notifier.send("coupon.created", {
    code: result.code,
    name: result.name,
    startAt: result.startAt,
    endAt: result.endAt,
    pricePlanId: result.pricePlanId,
    usageMode: result.usageMode,
  });

  return result;
}

module.exports = { generateMonthlyCoupon };
