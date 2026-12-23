const day = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long", timeZone: "Asia/Jerusalem" });
const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" });

export const formatDay = (date: Date) => day.format(date);

// Calendar day in Israel, comparable as text.
export const dayKey = (date: Date) => isoDay.format(date);

export const daysFromToday = (date: Date) =>
  Math.round((Date.parse(dayKey(date)) - Date.parse(dayKey(new Date()))) / 86_400_000);

export const relativeDay = (date: Date) => {
  const diff = daysFromToday(date);
  if (diff === 0) return "היום";
  if (diff === 1) return "מחר";
  if (diff === -1) return "אתמול";
  return formatDay(date);
};
