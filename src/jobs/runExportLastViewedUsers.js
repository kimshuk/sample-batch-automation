const { initDatabase } = require("../db");
const { getConfig } = require("../config");
const { createLocalStorage } = require("../integrations/storage");
const { createNotifier } = require("../integrations/notifier");
const { exportLastViewedUsers } = require("../services/export/exportLastViewedUsers");

async function main() {
  const config = getConfig();
  const { sequelize, models } = await initDatabase({ storage: config.dbStorage });

  try {
    const result = await exportLastViewedUsers({
      models,
      storage: createLocalStorage(),
      notifier: createNotifier(config),
      exportDir: config.exportDir,
    });

    console.log(JSON.stringify(result, null, 2));
  } finally {
    await sequelize.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
