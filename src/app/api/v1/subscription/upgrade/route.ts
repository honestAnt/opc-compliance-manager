import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const PLANS: Record<string, { name: string; price: string; features: string[] }> = {
  free: { name: "免费版", price: "¥0/月", features: ["最多 1 家公司", "基础文书模板", "在线编辑"] },
  basic: { name: "基础版", price: "¥99/月", features: ["最多 3 家公司", "全部文书模板", "电子签署", "PDF 报告下载"] },
  professional: { name: "专业版", price: "¥299/月", features: ["最多 10 家公司", "API 接入", "专属客服", "高级风险预警"] },
  enterprise: { name: "企业版", price: "¥999/月", features: ["无限公司", "定制化开发", "私有化部署", "专属律师团队"] },
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { plan } = await request.json()
  if (!plan || !PLANS[plan]) {
    return NextResponse.json({ code: 1001, message: "无效的套餐" }, { status: 400 })
  }

  const exist = await prisma.subscription.findUnique({ where: { userId: session.user.id } })
  if (exist) {
    await prisma.subscription.update({
      where: { userId: session.user.id },
      data: { plan, expireTime: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
    })
  } else {
    await prisma.subscription.create({
      data: { userId: session.user.id, plan, expireTime: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
    })
  }

  return NextResponse.json({ code: 0, message: "升级成功", data: { plan, planName: PLANS[plan].name } })
}

export async function GET() {
  return NextResponse.json({ code: 0, data: { plans: Object.entries(PLANS).map(([key, val]) => ({ key, ...val })) } })
}
