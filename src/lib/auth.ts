import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "phone",
      credentials: {
        phone: { label: "手机号", type: "text" },
        code: { label: "验证码", type: "text" },
      },
      async authorize(credentials) {
        const parsed = z
          .object({
            phone: z.string().regex(/^1[3-9]\d{9}$/),
            code: z.string().length(6),
          })
          .safeParse(credentials)

        if (!parsed.success) return null

        const { phone, code } = parsed.data

        const verificationCode = await prisma.verificationCode.findFirst({
          where: { phone, code, used: false, expiresAt: { gt: new Date() } },
          orderBy: { createdAt: "desc" },
        })

        if (!verificationCode) return null

        await prisma.verificationCode.update({
          where: { id: verificationCode.id },
          data: { used: true },
        })

        let user = await prisma.user.findUnique({ where: { phone } })

        if (!user) {
          user = await prisma.user.create({
            data: { phone },
          })
        }

        return { id: user.id, phone: user.phone, name: user.name }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.phone = (user as { phone?: string }).phone
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
})
