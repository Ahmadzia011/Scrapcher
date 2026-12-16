import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import crypto from "crypto";


import SupaBase from "./supabase";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {

        const supabase = SupaBase();

        if (!credentials?.email || !credentials?.password) return null;

        const hashedPassword = crypto
          .createHash("sha256")
          .update(credentials?.password)
          .digest("hex");
          

        // 1. Find user in Database
        const { data: userData, error: selectError } = await supabase.from("users").select('*').eq('email', credentials?.email).limit(1)
        if (selectError) {
          console.error("Auth select error:", selectError);
          return null;
        }
        const user = userData?.[0]
        // 2. Check if user exists and password matches
  
        
        if (user && user?.password === hashedPassword) {
          return {
            id: user?.id,
            email: user?.email,
            name: user?.name,
          };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: '/register',
  },
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = String(user.id);
        token.sub = String(user.id);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id || token.sub;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};