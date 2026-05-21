import Link from "next/link"
import { auth } from "@/lib/auth"

export default async function DashboardPage() {
  const session = await auth()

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
                <span className="text-4xl font-bold text-yellow-500">--</span>
                <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
                  待检测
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

        {/* 今日待办 */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900">今日待办事项</h3>
          <p className="mt-4 text-sm text-gray-400">暂无待办事项</p>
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
