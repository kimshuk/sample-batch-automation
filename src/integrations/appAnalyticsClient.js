function createAppAnalyticsClient(config) {
  if (config.appAnalyticsSource === "real") {
    return {
      async getDailyVisitors() {
        throw new Error("Real app analytics client is not configured in this sample repo.");
      },
    };
  }

  return {
    async getDailyVisitors() {
      return config.appAnalyticsMockVisitors;
    },
  };
}

module.exports = { createAppAnalyticsClient };
