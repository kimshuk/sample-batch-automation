const { DataTypes } = require("sequelize");

function defineModels(sequelize) {
  const Member = sequelize.define(
    "Member",
    {
      name: { type: DataTypes.STRING, allowNull: false },
      phone: { type: DataTypes.STRING, allowNull: false },
      status: { type: DataTypes.STRING, allowNull: false, defaultValue: "active" },
      registeredAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      lastViewedListingId: { type: DataTypes.INTEGER, allowNull: true },
      lastViewedAt: { type: DataTypes.DATE, allowNull: true },
    },
    { timestamps: false }
  );

  const Seller = sequelize.define(
    "Seller",
    {
      name: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false },
      status: { type: DataTypes.STRING, allowNull: false, defaultValue: "active" },
      registeredAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { timestamps: false }
  );

  const PartnerCompany = sequelize.define(
    "PartnerCompany",
    {
      name: { type: DataTypes.STRING, allowNull: false },
      status: { type: DataTypes.STRING, allowNull: false, defaultValue: "active" },
      registeredAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { timestamps: false }
  );

  const Listing = sequelize.define(
    "Listing",
    {
      title: { type: DataTypes.STRING, allowNull: false },
      state: { type: DataTypes.STRING, allowNull: false, defaultValue: "active" },
      registeredAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      dealAt: { type: DataTypes.DATE, allowNull: true },
      dealPrice: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { timestamps: false }
  );

  const InventoryAsset = sequelize.define(
    "InventoryAsset",
    {
      assetName: { type: DataTypes.STRING, allowNull: false },
      state: { type: DataTypes.STRING, allowNull: false, defaultValue: "active" },
      registeredAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { timestamps: false }
  );

  const PricePlan = sequelize.define(
    "PricePlan",
    {
      type: { type: DataTypes.STRING, allowNull: false },
      months: { type: DataTypes.INTEGER, allowNull: false },
      count: { type: DataTypes.INTEGER, allowNull: false },
      price: { type: DataTypes.INTEGER, allowNull: false },
      discountRate: { type: DataTypes.STRING, allowNull: false, defaultValue: "0" },
      token: { type: DataTypes.STRING, allowNull: false },
    },
    { timestamps: false }
  );

  const Coupon = sequelize.define(
    "Coupon",
    {
      name: { type: DataTypes.STRING, allowNull: false },
      code: { type: DataTypes.STRING, allowNull: false, unique: true },
      startAt: { type: DataTypes.DATE, allowNull: false },
      endAt: { type: DataTypes.DATE, allowNull: false },
      usageMode: { type: DataTypes.STRING, allowNull: false, defaultValue: "monthly" },
      isUsed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { timestamps: false }
  );

  const Payment = sequelize.define(
    "Payment",
    {
      type: { type: DataTypes.STRING, allowNull: false },
      months: { type: DataTypes.INTEGER, allowNull: false },
      count: { type: DataTypes.INTEGER, allowNull: false },
      usedCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      price: { type: DataTypes.INTEGER, allowNull: false },
      discountRate: { type: DataTypes.STRING, allowNull: false },
      token: { type: DataTypes.STRING, allowNull: false },
      memo: { type: DataTypes.STRING, allowNull: false },
    },
    { timestamps: false }
  );

  const MemberCoupon = sequelize.define(
    "MemberCoupon",
    {
      assignedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { timestamps: false }
  );

  const DailyMetricSnapshot = sequelize.define(
    "DailyMetricSnapshot",
    {
      snapshotDate: { type: DataTypes.DATEONLY, allowNull: false, unique: true },
      appVisitors: { type: DataTypes.INTEGER, allowNull: false },
      webVisitors: { type: DataTypes.INTEGER, allowNull: false },
      newListings: { type: DataTypes.INTEGER, allowNull: false },
      activeListings: { type: DataTypes.INTEGER, allowNull: false },
      completedListings: { type: DataTypes.INTEGER, allowNull: false },
      completedDealCount: { type: DataTypes.INTEGER, allowNull: false },
      completedDealAmount: { type: DataTypes.INTEGER, allowNull: false },
      newAssets: { type: DataTypes.INTEGER, allowNull: false },
      totalAssets: { type: DataTypes.INTEGER, allowNull: false },
      newMembers: { type: DataTypes.INTEGER, allowNull: false },
      totalMembers: { type: DataTypes.INTEGER, allowNull: false },
      newSellers: { type: DataTypes.INTEGER, allowNull: false },
      totalSellers: { type: DataTypes.INTEGER, allowNull: false },
      newPartnerCompanies: { type: DataTypes.INTEGER, allowNull: false },
      totalPartnerCompanies: { type: DataTypes.INTEGER, allowNull: false },
      newVerifiedListings: { type: DataTypes.INTEGER, allowNull: false },
      totalVerifiedListings: { type: DataTypes.INTEGER, allowNull: false },
      totalRegisteredListings: { type: DataTypes.INTEGER, allowNull: false },
      verifiedListingRatio: { type: DataTypes.STRING, allowNull: false },
      inactiveSellerDetails: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    },
    { timestamps: false }
  );

  Listing.belongsTo(Seller, { foreignKey: "sellerId" });
  Seller.hasMany(Listing, { foreignKey: "sellerId" });

  InventoryAsset.belongsTo(PartnerCompany, { foreignKey: "partnerCompanyId" });
  PartnerCompany.hasMany(InventoryAsset, { foreignKey: "partnerCompanyId" });

  Coupon.belongsTo(PricePlan, { foreignKey: "pricePlanId" });
  PricePlan.hasMany(Coupon, { foreignKey: "pricePlanId" });

  Payment.belongsTo(Seller, { foreignKey: "sellerId" });
  Seller.hasMany(Payment, { foreignKey: "sellerId" });

  Payment.belongsTo(PricePlan, { foreignKey: "pricePlanId" });
  PricePlan.hasMany(Payment, { foreignKey: "pricePlanId" });

  MemberCoupon.belongsTo(Member, { foreignKey: "memberId" });
  Member.hasMany(MemberCoupon, { foreignKey: "memberId" });

  MemberCoupon.belongsTo(Coupon, { foreignKey: "couponId" });
  Coupon.hasMany(MemberCoupon, { foreignKey: "couponId" });

  return {
    Member,
    Seller,
    PartnerCompany,
    Listing,
    InventoryAsset,
    PricePlan,
    Coupon,
    Payment,
    MemberCoupon,
    DailyMetricSnapshot,
  };
}

module.exports = { defineModels };
