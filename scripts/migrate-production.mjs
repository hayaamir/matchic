import { execSync } from "node:child_process";

// Preview builds may share the production database, so only production changes it.
if (process.env.VERCEL_ENV === "production") {
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}
