import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const companies = await prisma.company.findMany({
    where: { userId: session.user.id },
    select: { id: true, name: true, creditCode: true },
  })

  return NextResponse.json({ code: 0, message: "success", data: companies })
}
