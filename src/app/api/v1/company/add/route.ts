import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { name, creditCode, legalPerson, registeredCapital, establishDate, businessScope } = await request.json()

  if (!name || !creditCode || !legalPerson) {
    return NextResponse.json({ code: 1001, message: "缺少必填字段" }, { status: 400 })
  }

  const companyCount = await prisma.company.count({ where: { userId: session.user.id } })
  if (companyCount >= 5) {
    return NextResponse.json({ code: 1004, message: "最多添加5家公司" }, { status: 400 })
  }

  const company = await prisma.company.create({
    data: {
      userId: session.user.id,
      name,
      creditCode,
      legalPerson,
      registeredCapital: registeredCapital || null,
      establishDate: establishDate ? new Date(establishDate) : null,
      businessScope: businessScope || null,
    },
  })

  return NextResponse.json({ code: 0, message: "公司添加成功", data: { companyId: company.id } })
}
