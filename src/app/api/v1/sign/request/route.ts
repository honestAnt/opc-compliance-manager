import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { requestSignature } from "@/lib/sign"

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { documentId } = await request.json()
  if (!documentId) {
    return NextResponse.json({ code: 1001, message: "缺少文书ID" }, { status: 400 })
  }

  const document = await prisma.document.findUnique({ where: { id: documentId } })
  if (!document) {
    return NextResponse.json({ code: 404, message: "文书不存在" }, { status: 404 })
  }

  const company = await prisma.company.findFirst({
    where: { id: document.companyId, userId: session.user.id },
  })
  if (!company) {
    return NextResponse.json({ code: 403, message: "无权操作" }, { status: 403 })
  }

  if (document.signStatus !== "unsigned" && document.signStatus !== "cancelled") {
    return NextResponse.json({ code: 1002, message: "当前签署状态不允许发起签署" }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  const result = await requestSignature({
    documentId,
    signerName: user?.name || company.legalPerson,
    signerPhone: user?.phone || "",
  })

  await prisma.document.update({
    where: { id: documentId },
    data: { signStatus: "pending" },
  })

  return NextResponse.json({
    code: 0,
    message: "签署已发起",
    data: { signId: result.signId, signUrl: result.signUrl },
  })
}
