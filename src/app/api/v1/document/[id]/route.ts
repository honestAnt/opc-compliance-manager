import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { id } = await params

  const document = await prisma.document.findUnique({ where: { id } })
  if (!document) {
    return NextResponse.json({ code: 404, message: "文书不存在" }, { status: 404 })
  }

  const company = await prisma.company.findFirst({
    where: { id: document.companyId, userId: session.user.id },
  })
  if (!company) {
    return NextResponse.json({ code: 403, message: "无权访问" }, { status: 403 })
  }

  return NextResponse.json({ code: 0, data: document })
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { id } = await params
  const { content, name } = await request.json()

  const document = await prisma.document.findUnique({ where: { id } })
  if (!document) {
    return NextResponse.json({ code: 404, message: "文书不存在" }, { status: 404 })
  }

  const company = await prisma.company.findFirst({
    where: { id: document.companyId, userId: session.user.id },
  })
  if (!company) {
    return NextResponse.json({ code: 403, message: "无权访问" }, { status: 403 })
  }

  const updated = await prisma.document.update({
    where: { id },
    data: {
      ...(content !== undefined ? { content } : {}),
      ...(name !== undefined ? { name } : {}),
    },
  })

  return NextResponse.json({ code: 0, message: "更新成功", data: updated })
}
