import Link from "next/link"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getAlerts } from "@/lib/alerts"

export default async function DashboardPage() {
  const session = await auth()

  const company = await prisma.company.findFirst({
    where: { userId: session?.user?.id },
    orderBy: { createdAt: "desc" },
  })

  const latestReport = company
    ? await prisma.riskReport.findFirst({
        where: { companyId: company.id },
        orderBy: { createdAt: "desc" },
      })
    : null

  const alerts = session?.user?.id ? await getAlerts(session.user.id) : []

  const score = latestReport?.score
  const level = latestReport?.level
  const scoreColor = score != null
    ? score >= 80 ? "text-green-500" : score >= 60 ? "text-yellow-500" : "text-red-500"
    : "text-yellow-500"
  const levelLabel = !level ? "待检测" : level === "low" ? "低风险" : level === "medium" ? "中风险" : "高风险"

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">
        欢迎回来，{session?.user?.name || "用户"}
      </h1>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 风险概览卡片 */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">综合风险评分</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-4xl font-bold ${scoreColor}`}>
                  {score ?? "--"}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  !level ? "bg-yellow-100 text-yellow-700" :
                  level === "low" ? "bg-green-100 text-green-700" :
                  level === "medium" ? "bg-yellow-100 text-yellow-700" :
                  "bg-red-100 text-red-700"
                }`}>
                  {levelLabel}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <LinkButton href="/risk/dashboard" variant="outline">
                查看详细报告
              </LinkButton>
              <LinkButton href="/onboarding/risk-check" variant="primary">
                立即体检
              </LinkButton>
            </div>
          </div>
        </div>

        {/* 实时预警 */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-gray-900">实时预警</h3>
              {alerts.length > 0 && (
                <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white">
                  {alerts.filter((a) => a.level === "high").length}
                </span>
              )}
            </div>
            {alerts.length > 0 && (
              <Link href="/risk/dashboard" className="text-xs text-[#165DFF] hover:underline">
                查看全部
              </Link>
            )}
          </div>
          {alerts.length === 0 ? (
            <p className="mt-4 text-sm text-gray-400">暂无预警，继续保持</p>
          ) : (
            <div className="mt-3 space-y-2">
              {alerts.slice(0, 4).map((alert) => (
                <Link
                  key={alert.id}
                  href={alert.link || "#"}
                  className="block rounded-lg border border-gray-100 p-3 transition-colors hover:bg-gray-50"
                >
                  <div className="flex items-start gap-2">
                    <span className={`mt-0.5 h-2 w-2 flex-shrink-0 rounded-full ${
                      alert.level === "high" ? "bg-red-500" : alert.level === "medium" ? "bg-yellow-500" : "bg-blue-500"
                    }`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{alert.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{alert.description}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* 本月合规日历 */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900">本月合规日历</h3>
          <p className="mt-4 text-sm text-gray-400">暂无截止事项</p>
        </div>

        {/* 快捷功能 */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <h3 className="font-medium text-gray-900">常用功能</h3>
          <div className="mt-4 grid grid-cols-4 gap-4">
            {[
              { label: "生成股东决定", href: "/governance/documents/generate" },
              { label: "生成借款协议", href: "/governance/documents/generate" },
              { label: "上传文件", href: "/archive/library" },
              { label: "工商年报", href: "/industry-commerce/annual-report" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-center rounded-lg border border-gray-200 p-4 text-sm text-gray-600 hover:border-[#165DFF] hover:text-[#165DFF]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function LinkButton({
  href,
  variant,
  children,
}: {
  href: string
  variant: "primary" | "outline"
  children: React.ReactNode
}) {
  const base = "rounded-lg px-4 py-2 text-sm font-medium"
  const variants = {
    primary: "bg-[#FF7D00] text-white hover:bg-orange-600",
    outline: "border border-gray-300 text-gray-700 hover:bg-gray-50",
  }
  return (
    <Link href={href} className={`${base} ${variants[variant]}`}>
      {children}
    </Link>
  )
}
