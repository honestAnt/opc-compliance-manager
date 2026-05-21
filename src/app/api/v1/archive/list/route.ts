import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const companyId = searchParams.get("companyId")
  const categoryId = searchParams.get("categoryId")

  const where: Record<string, unknown> = {}
  if (companyId) {
    where.companyId = companyId
  } else {
    const company = await prisma.company.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    })
    if (company) where.companyId = company.id
  }
  if (categoryId) where.categoryId = Number(categoryId)

  const files = await prisma.file.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
  })

  return NextResponse.json({ code: 0, message: "success", data: { total: files.length, list: files } })
}
