import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const { phone } = await request.json()

    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      return NextResponse.json({ code: 1001, message: "手机号格式错误" }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({ where: { phone } })
    const type = existingUser ? "login" : "register"

    const code = String(Math.floor(100000 + Math.random() * 900000))

    await prisma.verificationCode.create({
      data: {
        phone,
        code,
        type,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    })

    // In production, send SMS via third-party service here
    console.log(`[DEV] Verification code for ${phone}: ${code}`)

    return NextResponse.json({ code: 0, message: "验证码已发送" })
  } catch (error) {
    console.error("Send code error:", error)
    return NextResponse.json({ code: 9999, message: "系统错误" }, { status: 500 })
  }
}
