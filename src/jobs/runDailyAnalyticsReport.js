const { initDatabase } = require("../db");
const { getConfig } = require("../config");
const { createAppAnalyticsClient } = require("../integrations/appAnalyticsClient");
const { createWebAnalyticsClient } = require("../integrations/webAnalyticsClient");
const { collectDailyMetrics } = require("../services/analytics/collectDailyMetrics");

async function main() {
  const config = getConfig();
  const { sequelize, models } = await initDatabase({ storage: config.dbStorage });

  try {
    const snapshot = await collectDailyMetrics({
      models,
      appAnalyticsClient: createAppAnalyticsClient(config),
      webAnalyticsClient: createWebAnalyticsClient(config),
    });

    console.log(JSON.stringify(snapshot, null, 2));
  } finally {
    await sequelize.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
