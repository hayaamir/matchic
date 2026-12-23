import "server-only";
import { headers } from "next/headers";

// Vercel sets this header itself, so a visitor cannot forge it there.
export const requestIp = async () =>
  (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
