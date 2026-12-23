import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authConfig } from "./auth.config";
import { findUserByEmail } from "@/lib/dal/auth/findUserByEmail.dal";
import { consumeRateLimit } from "@/lib/dal/security/consumeRateLimit.dal";
import { clearRateLimit } from "@/lib/dal/security/clearRateLimit.dal";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

// Compared against when the email is unknown, so both cases take the same time.
const dummyHash = bcrypt.hashSync("matchic-no-such-user", 12);

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
        const allowed = await Promise.all([
          consumeRateLimit(`login:${email}:${ip}`, 8, 15 * 60),
          consumeRateLimit(`login-ip:${ip}`, 60, 15 * 60),
          // Many addresses guessing one account's password.
          consumeRateLimit(`login-email:${email}`, 60, 60 * 60),
        ]);
        if (allowed.includes(false)) return null;

        const user = await findUserByEmail(email);
        const matches = await bcrypt.compare(password, user?.password ?? dummyHash);
        if (!user?.password || !matches || !user.isActive) return null;

        await clearRateLimit(`login:${email}:${ip}`);
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          passwordStamp: user.passwordChangedAt?.getTime() ?? 0,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.passwordStamp = user.passwordStamp ?? 0;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string;
      session.user.passwordStamp = (token.passwordStamp as number | undefined) ?? 0;
      return session;
    },
  },
});
