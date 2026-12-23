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

export const isRealDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const ageFrom = (dateOfBirth: string | null | undefined, now = new Date()) => {
  if (!dateOfBirth || !isRealDate(dateOfBirth)) return null;
  const [y, m, d] = dateOfBirth.split("-").map(Number);
  const beforeBirthday =
    now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d);
  return now.getFullYear() - y - (beforeBirthday ? 1 : 0);
};
