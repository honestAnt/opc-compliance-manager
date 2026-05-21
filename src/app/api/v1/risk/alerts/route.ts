import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getAlerts } from "@/lib/alerts"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const alerts = await getAlerts(session.user.id)

  return NextResponse.json({
    code: 0,
    data: {
      total: alerts.length,
      highCount: alerts.filter((a) => a.level === "high").length,
      mediumCount: alerts.filter((a) => a.level === "medium").length,
      list: alerts.slice(0, 10),
    },
  })
}
