function startOfDay(date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfDay(date) {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
}

function addDays(date, days) {
  const value = new Date(date);
  value.setDate(value.getDate() + days);
  return value;
}

function addMonths(date, months) {
  const value = new Date(date);
  value.setMonth(value.getMonth() + months);
  return value;
}

function startOfMonth(date) {
  const value = new Date(date);
  value.setDate(1);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfMonth(date) {
  const value = new Date(date);
  value.setMonth(value.getMonth() + 1, 0);
  value.setHours(23, 59, 59, 999);
  return value;
}

function formatDateKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

function getPreviousDayRange(baseDate = new Date()) {
  const previous = addDays(baseDate, -1);
  return {
    targetDate: previous,
    start: startOfDay(previous),
    end: endOfDay(previous),
  };
}

module.exports = {
  startOfDay,
  endOfDay,
  addDays,
  addMonths,
  startOfMonth,
  endOfMonth,
  formatDateKey,
  getPreviousDayRange,
};
