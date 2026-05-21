import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(request: Request) {
  try {
    const { phone, code, password } = await request.json()

    if (!phone || !code || !password) {
      return NextResponse.json({ code: 1001, message: "参数不完整" }, { status: 400 })
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return NextResponse.json({ code: 1001, message: "手机号格式错误" }, { status: 400 })
    }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      return NextResponse.json({ code: 1001, message: "密码格式不符合要求" }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({ where: { phone } })
    if (existingUser) {
      return NextResponse.json({ code: 1002, message: "该手机号已注册" }, { status: 400 })
    }

    const verificationCode = await prisma.verificationCode.findFirst({
      where: { phone, code, type: "register", used: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    })
    if (!verificationCode) {
      return NextResponse.json({ code: 1003, message: "验证码错误或已过期" }, { status: 400 })
    }

    await prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { used: true },
    })

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: { phone, password: hashedPassword },
    })

    await prisma.subscription.create({
      data: { userId: user.id, plan: "free" },
    })

    return NextResponse.json({
      code: 0,
      message: "注册成功",
      data: { userId: user.id },
    })
  } catch (error) {
    console.error("Register error:", error)
    return NextResponse.json({ code: 9999, message: "系统错误" }, { status: 500 })
  }
}
