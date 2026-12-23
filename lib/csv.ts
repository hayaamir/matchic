// A cell that starts with one of = + - @ runs as a formula in Excel, so it gets a leading quote.
const cell = (value: string | number | null) => {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

// The BOM makes Excel read the Hebrew correctly.
export const toCsv = (rows: (string | number | null)[][]) =>
  "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
