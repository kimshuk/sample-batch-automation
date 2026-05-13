const fs = require("fs");
const path = require("path");
const { Sequelize } = require("sequelize");
const { defineModels } = require("./models");

async function initDatabase(options = {}) {
  const storage = options.storage || path.join(process.cwd(), "tmp", "sample-batch.sqlite");
  const logging = options.logging || false;

  if (storage !== ":memory:") {
    fs.mkdirSync(path.dirname(storage), { recursive: true });
  }

  const sequelize = new Sequelize({
    dialect: "sqlite",
    storage,
    logging,
  });

  const models = defineModels(sequelize);
  await sequelize.sync();

  return { sequelize, models };
}

module.exports = { initDatabase };
