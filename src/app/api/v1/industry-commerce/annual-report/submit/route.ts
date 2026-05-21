import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { reportId } = await request.json()

  const report = await prisma.annualReport.findUnique({ where: { id: reportId } })
  if (!report) {
    return NextResponse.json({ code: 1004, message: "年报不存在" }, { status: 404 })
  }

  const updatedReport = await prisma.annualReport.update({
    where: { id: reportId },
    data: {
      status: "submitted",
      submitTime: new Date(),
    },
  })

  return NextResponse.json({
    code: 0,
    message: "年报提交成功",
    data: { submitTime: updatedReport.submitTime },
  })
}
