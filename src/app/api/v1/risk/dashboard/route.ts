import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const company = await prisma.company.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  })

  if (!company) {
    return NextResponse.json({
      code: 0,
      data: { score: null, level: null, highRisks: [], mediumRisks: [], lowRisks: [] },
    })
  }

  const latestReport = await prisma.riskReport.findFirst({
    where: { companyId: company.id },
    orderBy: { createdAt: "desc" },
  })

  const risks = await prisma.risk.findMany({
    where: { companyId: company.id, status: "pending" },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({
    code: 0,
    data: {
      score: latestReport?.score ?? null,
      level: latestReport?.level ?? null,
      highRisks: risks.filter((r) => r.level === "high"),
      mediumRisks: risks.filter((r) => r.level === "medium"),
      lowRisks: risks.filter((r) => r.level === "low"),
    },
  })
}
