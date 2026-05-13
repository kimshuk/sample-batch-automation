const test = require("node:test");
const assert = require("node:assert/strict");
const { addDays } = require("../src/utils/dateRange");
const { collectDailyMetrics } = require("../src/services/analytics/collectDailyMetrics");
const { setupTestDb, cleanupTestDb } = require("./helpers");

test("daily analytics batch aggregates yesterday metrics and inactive sellers", async () => {
  const context = await setupTestDb();
  const { models } = context;
  const now = new Date("2026-05-12T09:00:00.000Z");

  try {
    const sellerA = await models.Seller.create({ name: "Seller A", email: "a@example.com", registeredAt: addDays(now, -120) });
    const sellerB = await models.Seller.create({ name: "Seller B", email: "b@example.com", registeredAt: addDays(now, -5) });
    const company = await models.PartnerCompany.create({ name: "Partner", registeredAt: addDays(now, -30) });

    await models.Member.bulkCreate([
      { name: "Member A", phone: "010-0000-0001", registeredAt: addDays(now, -1) },
      { name: "Member B", phone: "010-0000-0002", registeredAt: addDays(now, -2) },
    ]);

    await models.Listing.bulkCreate([
      { title: "Old Completed", sellerId: sellerA.id, state: "completed", registeredAt: addDays(now, -100), dealAt: addDays(now, -1), dealPrice: 5000000, isVerified: true },
      { title: "Yesterday A", sellerId: sellerA.id, state: "active", registeredAt: addDays(now, -1), isVerified: true },
      { title: "Yesterday B", sellerId: sellerB.id, state: "active", registeredAt: addDays(now, -1), isVerified: false },
    ]);

    await models.InventoryAsset.bulkCreate([
      { assetName: "Asset A", partnerCompanyId: company.id, registeredAt: addDays(now, -1) },
      { assetName: "Asset B", partnerCompanyId: company.id, registeredAt: addDays(now, -10) },
    ]);

    const snapshot = await collectDailyMetrics({
      models,
      appAnalyticsClient: { getDailyVisitors: async () => 120 },
      webAnalyticsClient: { getDailyVisitors: async () => 80 },
      baseDate: now,
    });

    assert.equal(snapshot.appVisitors, 120);
    assert.equal(snapshot.webVisitors, 80);
    assert.equal(snapshot.newListings, 2);
    assert.equal(snapshot.activeListings, 2);
    assert.equal(snapshot.completedListings, 1);
    assert.equal(snapshot.completedDealCount, 1);
    assert.equal(snapshot.completedDealAmount, 5000000);
    assert.equal(snapshot.newAssets, 1);
    assert.equal(snapshot.totalAssets, 2);
    assert.equal(snapshot.newMembers, 1);
    assert.equal(snapshot.totalMembers, 2);
    assert.equal(snapshot.newSellers, 0);
    assert.equal(snapshot.totalSellers, 2);
    assert.equal(snapshot.totalVerifiedListings, 2);
    assert.equal(snapshot.totalRegisteredListings, 3);
    assert.equal(snapshot.verifiedListingRatio, "2/3");
    assert.equal(snapshot.inactiveSellerDetails.length, 1);
    assert.equal(snapshot.inactiveSellerDetails[0].sellerName, "Seller A");
  } finally {
    await cleanupTestDb(context);
  }
});
