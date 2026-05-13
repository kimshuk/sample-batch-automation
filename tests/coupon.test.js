const test = require("node:test");
const assert = require("node:assert/strict");
const { generateMonthlyCoupon } = require("../src/services/coupon/generateMonthlyCoupon");
const { setupTestDb, cleanupTestDb } = require("./helpers");

test("monthly coupon batch retries when a duplicate code exists", async () => {
  const context = await setupTestDb();
  const { models } = context;
  const sentEvents = [];

  try {
    const plan = await models.PricePlan.create({
      type: "listing",
      months: 1,
      count: 30,
      price: 100000,
      discountRate: "0",
      token: "plan-token",
    });

    await models.Coupon.create({
      name: "MONTHLY-DUPLICATE",
      code: "MONTHLY-DUPLICATE",
      startAt: new Date("2026-05-01T00:00:00.000Z"),
      endAt: new Date("2026-06-30T23:59:59.999Z"),
      usageMode: "monthly",
      isUsed: false,
      pricePlanId: plan.id,
    });

    const generatedCodes = ["MONTHLY-DUPLICATE", "MONTHLY-UNIQUE"];
    const coupon = await generateMonthlyCoupon({
      models,
      notifier: {
        async send(eventName, payload) {
          sentEvents.push({ eventName, payload });
        },
      },
      pricePlanId: plan.id,
      baseDate: new Date("2026-05-12T09:00:00.000Z"),
      codeGenerator: () => generatedCodes.shift(),
    });

    assert.equal(coupon.code, "MONTHLY-UNIQUE");
    assert.equal(coupon.usageMode, "monthly");
    assert.equal(sentEvents.length, 1);
    assert.equal(sentEvents[0].eventName, "coupon.created");
  } finally {
    await cleanupTestDb(context);
  }
});
