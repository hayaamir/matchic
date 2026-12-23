import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    passwordStamp?: number;
  }
  interface Session {
    user: {
      id: string;
      passwordStamp?: number;
    } & DefaultSession["user"];
  }
}
