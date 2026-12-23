// One comparable form for a phone number: 052-123 4567 and +972 52 1234567 are the same person.
export const phoneKey = (phone: string) => {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  if (!digits) return null;
  return digits.startsWith("972") ? digits : digits.startsWith("0") ? `972${digits.slice(1)}` : digits;
};
