import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { axiosBaseApi } from "./lib/http-requests";
import { jwtDecode } from "jwt-decode";

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "you@example.com",
        },
        password: { label: "Password", type: "password", placeholder: "*****" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        try {
          const res = await axiosBaseApi.post("/auth/sign-in", {
            email: credentials.email,
            password: credentials.password,
          });

          const {
            data: { user, accessToken },
          } = res.data;

          if (!user && !accessToken) return null;

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            info: {
              ...user,
              createdAt: new Date(user.createdAt),
            },
            access_token: accessToken,
          };
        } catch (error) {
          console.log("Credentials sign-in error: ", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, profile, account }) {
      switch (account?.provider) {
        case "google": {
          if (!profile?.email) return false;

          const payload = {
            email: profile?.email,
            name: profile?.name,
            picture: profile?.picture,
            phone: profile?.phone_number,
          };

          try {
            const res = await axiosBaseApi.post(
              "/auth/google/sign-in",
              payload,
            );

            if (!res.data) return false;

            const { data } = res.data;

            user.info = data.user;
            user.access_token = data.accessToken;

            return true;
          } catch (error) {
            console.log("Sign-in error: ", error);
            return false;
          }
        }
        case "credentials":
          return true;
        default:
          return false;
      }
    },
    async jwt({ token, user }) {
      if (user?.info) token.info = user.info;
      if (user?.access_token) token.access_token = user.access_token;

      if (token?.access_token) {
        const decoded = jwtDecode(token.access_token);

        const now = Math.floor(Date.now() / 1000);
        const isExpired = decoded.exp && now >= decoded.exp;

        if (isExpired) {
          return null;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token?.info) session.user.info = token.info;
      if (token?.access_token) session.user.access_token = token.access_token;

      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/error",
  },
});
