const path = require("path");
const { Op } = require("sequelize");
const { formatDateKey, getPreviousDayRange } = require("../../utils/dateRange");
const { toCsv } = require("../../utils/csv");

async function exportLastViewedUsers(options) {
  const { models, storage, notifier, exportDir, baseDate = new Date() } = options;
  const { Member } = models;
  const range = getPreviousDayRange(baseDate);

  const rows = await Member.findAll({
    attributes: ["id", "name", "phone", "lastViewedListingId", "lastViewedAt"],
    where: {
      lastViewedAt: {
        [Op.between]: [range.start, range.end],
      },
    },
    raw: true,
  });

  const exportRows = rows.map((row) => ({
    memberId: row.id,
    memberName: row.name,
    phone: row.phone,
    lastViewedListingId: row.lastViewedListingId,
    lastViewedAt: row.lastViewedAt,
  }));

  const headers = ["memberId", "memberName", "phone", "lastViewedListingId", "lastViewedAt"];
  const csv = toCsv(exportRows, headers);
  const fileName = `last-viewed-users-${formatDateKey(range.targetDate)}.csv`;
  const filePath = await storage.writeText(path.join(exportDir, fileName), csv);

  await notifier.send("export.created", {
    filePath,
    rowCount: exportRows.length,
    targetDate: formatDateKey(range.targetDate),
  });

  return { filePath, rowCount: exportRows.length, rows: exportRows };
}

module.exports = { exportLastViewedUsers };
