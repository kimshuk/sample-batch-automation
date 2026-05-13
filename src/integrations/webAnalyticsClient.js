function createWebAnalyticsClient(config) {
  if (config.webAnalyticsSource === "real") {
    return {
      async getDailyVisitors() {
        throw new Error("Real web analytics client is not configured in this sample repo.");
      },
    };
  }

  return {
    async getDailyVisitors() {
      return config.webAnalyticsMockVisitors;
    },
  };
}

module.exports = { createWebAnalyticsClient };
