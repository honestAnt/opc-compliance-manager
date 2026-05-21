import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { querySignStatus } from "@/lib/sign"

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const documentId = searchParams.get("documentId")
  if (!documentId) {
    return NextResponse.json({ code: 1001, message: "缺少文书ID" }, { status: 400 })
  }

  const document = await prisma.document.findUnique({ where: { id: documentId } })
  if (!document) {
    return NextResponse.json({ code: 404, message: "文书不存在" }, { status: 404 })
  }

  // 如果已是最终状态，直接返回
  if (document.signStatus === "signed" || document.signStatus === "cancelled") {
    return NextResponse.json({
      code: 0,
      data: { status: document.signStatus },
    })
  }

  // 查询签署服务状态
  const signStatus = await querySignStatus(documentId)

  // 如果外部服务显示已签署，更新数据库
  if (signStatus.status === "signed" && document.signStatus !== "signed") {
    await prisma.document.update({
      where: { id: documentId },
      data: { signStatus: "signed" },
    })
  }

  return NextResponse.json({
    code: 0,
    data: { status: signStatus.status === "signed" ? "signed" : document.signStatus },
  })
}
