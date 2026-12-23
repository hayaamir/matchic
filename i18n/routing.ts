import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // The product is Hebrew only for now. Add a locale here together with its translations.
  locales: ["he"],
  defaultLocale: "he",
});
