import type { NextAuthConfig } from "next-auth";

const publicPages = ["", "/login", "/privacy", "/accessibility", "/q", "/reset"];

export const isPublicPath = (pathname: string) => {
  if (pathname.startsWith("/api/auth/")) return true;
  const path = pathname.replace(/^\/he(?=\/|$)/, "").replace(/\/$/, "");
  return publicPages.some((page) => path === page || (page !== "" && path.startsWith(`${page}/`)));
};

// Edge-safe config — no Prisma imports here (middleware runs on Edge runtime)
export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt", maxAge: 14 * 24 * 60 * 60 },
  trustHost: true,
  pages: {
    signIn: "/he/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      return isPublicPath(nextUrl.pathname) || !!auth?.user;
    },
  },
  providers: [],
};
