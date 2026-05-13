const fs = require("fs/promises");
const os = require("os");
const path = require("path");
const { initDatabase } = require("../src/db");

async function setupTestDb() {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "sample-batch-"));
  const dbPath = path.join(tempDir, "test.sqlite");
  const context = await initDatabase({ storage: dbPath });
  return { ...context, tempDir, dbPath };
}

async function cleanupTestDb(context) {
  await context.sequelize.close();
  await fs.rm(context.tempDir, { recursive: true, force: true });
}

module.exports = { setupTestDb, cleanupTestDb };
