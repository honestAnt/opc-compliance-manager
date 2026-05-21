import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * 法大大签署回调 webhook
 * 生产环境需要验证签名
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { documentId, status } = body

    if (!documentId || !status) {
      return NextResponse.json({ code: 1001, message: "参数不完整" }, { status: 400 })
    }

    const validStatuses = ["signed", "cancelled", "expired"]
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ code: 1001, message: "无效的签署状态" }, { status: 400 })
    }

    const document = await prisma.document.findUnique({ where: { id: documentId } })
    if (!document) {
      return NextResponse.json({ code: 404, message: "文书不存在" }, { status: 404 })
    }

    await prisma.document.update({
      where: { id: documentId },
      data: {
        signStatus: status,
        signedPdfUrl: status === "signed" ? `s3://opc-files/signed/${documentId}.pdf` : null,
      },
    })

    return NextResponse.json({ code: 0, message: "回调处理成功" })
  } catch {
    return NextResponse.json({ code: 9999, message: "系统错误" }, { status: 500 })
  }
}
