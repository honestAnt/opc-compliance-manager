import Link from "next/link"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function RiskDashboardPage() {
  const session = await auth()
  const company = await prisma.company.findFirst({
    where: { userId: session?.user?.id },
    orderBy: { createdAt: "desc" },
  })

  const report = company
    ? await prisma.riskReport.findFirst({
        where: { companyId: company.id },
        orderBy: { createdAt: "desc" },
      })
    : null

  const risks = company
    ? await prisma.risk.findMany({
        where: { companyId: company.id, status: "pending" },
        orderBy: { createdAt: "desc" },
      })
    : []

  const highRisks = risks.filter((r) => r.level === "high")
  const mediumRisks = risks.filter((r) => r.level === "medium")
  const lowRisks = risks.filter((r) => r.level === "low")

  const scoreColor = !report ? "text-gray-400" : report.score >= 80 ? "text-green-500" : report.score >= 60 ? "text-yellow-500" : "text-red-500"
  const levelLabel = !report ? "未检测" : report.level === "low" ? "低风险" : report.level === "medium" ? "中风险" : "高风险"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">风险体检</h1>
        <Link
          href="/onboarding/risk-check"
          className="rounded-lg bg-[#165DFF] px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          立即体检
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">综合风险评分</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className={`text-4xl font-bold ${scoreColor}`}>
                {report?.score ?? "--"}
              </span>
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                {levelLabel}
              </span>
            </div>
          </div>
          {report && (
            <Link
              href={`/risk/report?id=${report.id}`}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              查看详细报告
            </Link>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {highRisks.length > 0 && (
          <div>
            <h3 className="mb-3 font-medium text-red-600">高风险事项 ({highRisks.length})</h3>
            {highRisks.map((risk) => (
              <RiskCard key={risk.id} risk={risk} />
            ))}
          </div>
        )}
        {mediumRisks.length > 0 && (
          <div>
            <h3 className="mb-3 font-medium text-yellow-600">中风险事项 ({mediumRisks.length})</h3>
            {mediumRisks.map((risk) => (
              <RiskCard key={risk.id} risk={risk} />
            ))}
          </div>
        )}
        {lowRisks.length > 0 && (
          <div>
            <h3 className="mb-3 font-medium text-blue-600">低风险事项 ({lowRisks.length})</h3>
            {lowRisks.map((risk) => (
              <RiskCard key={risk.id} risk={risk} />
            ))}
          </div>
        )}
        {risks.length === 0 && <p className="py-8 text-center text-gray-400">暂无风险事项</p>}
      </div>
    </div>
  )
}

function RiskCard({ risk }: { risk: { id: string; description: string; consequence: string | null; suggestion: string | null; level: string } }) {
  const bg = risk.level === "high" ? "bg-red-50 border-red-200" : risk.level === "medium" ? "bg-yellow-50 border-yellow-200" : "bg-blue-50 border-blue-200"
  return (
    <div className={`mb-2 rounded-lg border p-4 ${bg}`}>
      <p className="font-medium text-gray-900">{risk.description}</p>
      {risk.consequence && <p className="mt-1 text-sm text-gray-600">后果：{risk.consequence}</p>}
      {risk.suggestion && <p className="mt-1 text-sm text-gray-600">建议：{risk.suggestion}</p>}
    </div>
  )
}
