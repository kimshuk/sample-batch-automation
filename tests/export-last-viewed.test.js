const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs/promises");
const path = require("path");
const { addDays } = require("../src/utils/dateRange");
const { exportLastViewedUsers } = require("../src/services/export/exportLastViewedUsers");
const { setupTestDb, cleanupTestDb } = require("./helpers");

test("last viewed export writes yesterday rows to csv and notifies", async () => {
  const context = await setupTestDb();
  const { models, tempDir } = context;
  const events = [];
  const now = new Date("2026-05-12T09:00:00.000Z");

  try {
    await models.Member.bulkCreate([
      { name: "Member A", phone: "010-0000-0001", lastViewedListingId: 10, lastViewedAt: addDays(now, -1) },
      { name: "Member B", phone: "010-0000-0002", lastViewedListingId: 20, lastViewedAt: addDays(now, -1) },
      { name: "Member C", phone: "010-0000-0003", lastViewedListingId: 30, lastViewedAt: now },
    ]);

    const result = await exportLastViewedUsers({
      models,
      storage: {
        async writeText(targetPath, contents) {
          const absolute = path.join(tempDir, targetPath);
          await fs.mkdir(path.dirname(absolute), { recursive: true });
          await fs.writeFile(absolute, contents, "utf8");
          return absolute;
        },
      },
      notifier: {
        async send(eventName, payload) {
          events.push({ eventName, payload });
        },
      },
      exportDir: "exports",
      baseDate: now,
    });

    const csv = await fs.readFile(result.filePath, "utf8");
    assert.equal(result.rowCount, 2);
    assert.match(csv, /memberId,memberName,phone,lastViewedListingId,lastViewedAt/);
    assert.match(csv, /Member A/);
    assert.match(csv, /Member B/);
    assert.doesNotMatch(csv, /Member C/);
    assert.equal(events.length, 1);
    assert.equal(events[0].eventName, "export.created");
  } finally {
    await cleanupTestDb(context);
  }
});
