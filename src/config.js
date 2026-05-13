const path = require("path");

function getConfig() {
  return {
    dbStorage: process.env.DB_STORAGE || path.join(process.cwd(), "tmp", "sample-batch.sqlite"),
    exportDir: process.env.EXPORT_DIR || path.join(process.cwd(), "tmp", "exports"),
    appAnalyticsSource: process.env.APP_ANALYTICS_SOURCE || "mock",
    webAnalyticsSource: process.env.WEB_ANALYTICS_SOURCE || "mock",
    notifier: process.env.NOTIFIER || "console",
    appAnalyticsMockVisitors: parseInt(process.env.APP_ANALYTICS_MOCK_VISITORS || "120", 10),
    webAnalyticsMockVisitors: parseInt(process.env.WEB_ANALYTICS_MOCK_VISITORS || "80", 10),
    slackWebhookUrl: process.env.SLACK_WEBHOOK_URL || "",
  };
}

module.exports = { getConfig };
