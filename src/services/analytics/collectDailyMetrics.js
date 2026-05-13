const { Op, fn, col } = require("sequelize");
const { addDays, formatDateKey, getPreviousDayRange } = require("../../utils/dateRange");

async function collectDailyMetrics(options) {
  const { models, appAnalyticsClient, webAnalyticsClient, baseDate = new Date() } = options;
  const { Listing, Seller, Member, PartnerCompany, InventoryAsset, DailyMetricSnapshot } = models;
  const range = getPreviousDayRange(baseDate);
  const inactiveWindowStart = addDays(range.start, -90);

  const [appVisitors, webVisitors] = await Promise.all([
    appAnalyticsClient.getDailyVisitors(range.targetDate),
    webAnalyticsClient.getDailyVisitors(range.targetDate),
  ]);

  const newListings = await Listing.findAll({
    where: {
      registeredAt: { [Op.between]: [range.start, range.end] },
    },
    raw: true,
  });

  const uniqueSellerIds = [...new Set(newListings.map((item) => item.sellerId).filter(Boolean))];
  const inactiveSellerDetails = [];

  for (const sellerId of uniqueSellerIds) {
    const seller = await Seller.findByPk(sellerId, { raw: true });
    if (!seller) {
      continue;
    }

    if (new Date(seller.registeredAt) > inactiveWindowStart) {
      continue;
    }

    const recentListingCount = await Listing.count({
      where: {
        sellerId,
        registeredAt: {
          [Op.gte]: inactiveWindowStart,
          [Op.lt]: range.start,
        },
      },
    });

    if (recentListingCount === 0) {
      const yesterdayListingCount = newListings.filter((item) => item.sellerId === sellerId).length;
      const totalListingCount = await Listing.count({ where: { sellerId } });

      inactiveSellerDetails.push({
        sellerId: seller.id,
        sellerName: seller.name,
        sellerEmail: seller.email,
        yesterdayListingCount,
        totalListingCount,
      });
    }
  }

  const listingStateCounts = await Listing.findAll({
    attributes: ["state", [fn("COUNT", col("id")), "count"]],
    group: ["state"],
    raw: true,
  });

  const activeListings = Number(listingStateCounts.find((item) => item.state === "active")?.count || 0);
  const completedListings = Number(listingStateCounts.find((item) => item.state === "completed")?.count || 0);

  const completedDealCount = await Listing.count({
    where: {
      state: "completed",
      dealAt: { [Op.between]: [range.start, range.end] },
    },
  });

  const completedDealAmountValue = await Listing.sum("dealPrice", {
    where: {
      state: "completed",
      dealAt: { [Op.between]: [range.start, range.end] },
    },
  });
  const completedDealAmount = Number(completedDealAmountValue || 0);

  const [newAssets, totalAssets, newMembers, totalMembers, newSellers, totalSellers, newPartnerCompanies, totalPartnerCompanies, newVerifiedListings, totalVerifiedListings, totalRegisteredListings] =
    await Promise.all([
      InventoryAsset.count({ where: { state: "active", registeredAt: { [Op.between]: [range.start, range.end] } } }),
      InventoryAsset.count({ where: { state: "active", registeredAt: { [Op.lt]: range.end } } }),
      Member.count({ where: { status: "active", registeredAt: { [Op.between]: [range.start, range.end] } } }),
      Member.count({ where: { status: "active", registeredAt: { [Op.lt]: range.end } } }),
      Seller.count({ where: { status: "active", registeredAt: { [Op.between]: [range.start, range.end] } } }),
      Seller.count({ where: { status: "active", registeredAt: { [Op.lt]: range.end } } }),
      PartnerCompany.count({ where: { status: "active", registeredAt: { [Op.between]: [range.start, range.end] } } }),
      PartnerCompany.count({ where: { status: "active", registeredAt: { [Op.lt]: range.end } } }),
      Listing.count({ where: { isVerified: true, registeredAt: { [Op.between]: [range.start, range.end] } } }),
      Listing.count({ where: { isVerified: true, registeredAt: { [Op.lt]: range.end } } }),
      Listing.count(),
    ]);

  const verifiedListingRatio = `${totalVerifiedListings}/${totalRegisteredListings}`;
  const snapshotDate = formatDateKey(range.targetDate);

  const payload = {
    snapshotDate,
    appVisitors,
    webVisitors,
    newListings: newListings.length,
    activeListings,
    completedListings,
    completedDealCount,
    completedDealAmount,
    newAssets,
    totalAssets,
    newMembers,
    totalMembers,
    newSellers,
    totalSellers,
    newPartnerCompanies,
    totalPartnerCompanies,
    newVerifiedListings,
    totalVerifiedListings,
    totalRegisteredListings,
    verifiedListingRatio,
    inactiveSellerDetails,
  };

  const [snapshot, created] = await DailyMetricSnapshot.findOrCreate({
    where: { snapshotDate },
    defaults: payload,
  });

  if (!created) {
    await snapshot.update(payload);
  }

  return snapshot.get({ plain: true });
}

module.exports = { collectDailyMetrics };
