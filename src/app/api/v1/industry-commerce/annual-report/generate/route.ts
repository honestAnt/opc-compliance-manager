import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { companyId, year } = await request.json()

  if (!companyId || !year) {
    return NextResponse.json({ code: 1001, message: "参数不完整" }, { status: 400 })
  }

  const company = await prisma.company.findFirst({
    where: { id: companyId, userId: session.user.id },
  })
  if (!company) {
    return NextResponse.json({ code: 1004, message: "公司不存在" }, { status: 404 })
  }

  const report = await prisma.annualReport.create({
    data: {
      companyId,
      year,
      status: "draft",
      data: {
        basicInfo: { name: company.name, creditCode: company.creditCode, address: "" },
        shareholderInfo: { name: company.legalPerson, amount: company.registeredCapital || "" },
        financialInfo: { totalAssets: "", totalLiabilities: "", totalRevenue: "", netProfit: "" },
      },
    },
  })

  return NextResponse.json({
    code: 0,
    message: "年报草稿生成成功",
    data: { reportId: report.id, status: "draft", data: report.data },
  })
}
