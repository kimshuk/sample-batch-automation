const { initDatabase } = require("../db");
const { getConfig } = require("../config");
const { addDays } = require("../utils/dateRange");

async function seedDemoData() {
  const config = getConfig();
  const { sequelize, models } = await initDatabase({ storage: config.dbStorage });
  const { PricePlan, Member, Seller, PartnerCompany, Listing, InventoryAsset } = models;
  const now = new Date();

  try {
    await sequelize.sync({ force: true });

    const [listingPlan] = await PricePlan.bulkCreate([
      { type: "listing", months: 1, count: 30, price: 100000, discountRate: "0", token: "listing-basic" },
      { type: "featured", months: 1, count: 10, price: 200000, discountRate: "10", token: "featured-basic" },
    ]);

    const [sellerA, sellerB] = await Seller.bulkCreate([
      { name: "Seller A", email: "seller-a@example.com", registeredAt: addDays(now, -120) },
      { name: "Seller B", email: "seller-b@example.com", registeredAt: addDays(now, -10) },
    ]);

    const [company] = await PartnerCompany.bulkCreate([{ name: "Partner Company A", registeredAt: addDays(now, -40) }]);

    await Member.bulkCreate([
      { name: "Member One", phone: "010-1111-1111", registeredAt: addDays(now, -15), lastViewedListingId: 1, lastViewedAt: addDays(now, -1) },
      { name: "Member Two", phone: "010-2222-2222", registeredAt: addDays(now, -2), lastViewedListingId: 2, lastViewedAt: addDays(now, -1) },
      { name: "Member Three", phone: "010-3333-3333", registeredAt: addDays(now, -1), lastViewedListingId: 3, lastViewedAt: now },
    ]);

    await Listing.bulkCreate([
      { title: "Older Listing", sellerId: sellerA.id, state: "completed", registeredAt: addDays(now, -100), dealAt: addDays(now, -1), dealPrice: 3500000, isVerified: true },
      { title: "Yesterday Listing A", sellerId: sellerA.id, state: "active", registeredAt: addDays(now, -1), dealPrice: 0, isVerified: true },
      { title: "Yesterday Listing B", sellerId: sellerB.id, state: "active", registeredAt: addDays(now, -1), dealPrice: 0, isVerified: false },
    ]);

    await InventoryAsset.bulkCreate([
      { assetName: "Asset A", partnerCompanyId: company.id, registeredAt: addDays(now, -1) },
      { assetName: "Asset B", partnerCompanyId: company.id, registeredAt: addDays(now, -5) },
    ]);

    console.log(JSON.stringify({ seeded: true, pricePlanId: listingPlan.id }, null, 2));
  } finally {
    await sequelize.close();
  }
}

seedDemoData().catch((error) => {
  console.error(error);
  process.exit(1);
});
