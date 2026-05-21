import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DownloadPDFButton } from "./_components/download-pdf-button"

export default async function RiskReportPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const { id } = await searchParams
  const session = await auth()

  const report = id
    ? await prisma.riskReport.findUnique({ where: { id } })
    : await prisma.riskReport.findFirst({
        where: {
          company: { userId: session?.user?.id },
        },
        orderBy: { createdAt: "desc" },
      })

  if (!report) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold text-gray-900">风险报告</h1>
        <div className="rounded-xl bg-white p-12 text-center text-gray-400">
          <p>暂无风险报告，请先进行风险体检</p>
        </div>
      </div>
    )
  }

  const score = report.score
  const level = report.level
  const scoreColor = score >= 80 ? "text-green-500" : score >= 60 ? "text-yellow-500" : "text-red-500"
  const levelLabel = level === "low" ? "低风险" : level === "medium" ? "中风险" : "高风险"
  const dimScores = (report.dimensionScores as Record<string, number>) || {}

  const dimensions = [
    { key: "governance", label: "公司治理" },
    { key: "propertyMixing", label: "财产混同" },
    { key: "contract", label: "合同风险" },
    { key: "labor", label: "劳动用工" },
    { key: "intellectualProperty", label: "知识产权" },
    { key: "industryCommerceTax", label: "工商税务" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">风险体检报告</h1>
        <div className="flex items-center gap-4">
          <DownloadPDFButton
            data={{
              score: report.score,
              level: report.level,
              createdAt: report.createdAt.toISOString(),
              dimensionScores: dimScores,
            }}
          />
          <p className="text-sm text-gray-400">
            生成时间：{new Date(report.createdAt).toLocaleString("zh-CN")}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">综合风险评分</p>
        <div className="mt-2 flex items-baseline gap-3">
          <span className={`text-5xl font-bold ${scoreColor}`}>{score}</span>
          <span className="text-lg text-gray-500">/ 100</span>
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${
            level === "low" ? "bg-green-100 text-green-700" :
            level === "medium" ? "bg-yellow-100 text-yellow-700" :
            "bg-red-100 text-red-700"
          }`}>
            {levelLabel}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 font-medium text-gray-900">各维度评分</h3>
        <div className="space-y-4">
          {dimensions.map((dim) => {
            const s = dimScores[dim.key] || 0
            return (
              <div key={dim.key} className="flex items-center gap-4">
                <span className="w-20 text-sm text-gray-600">{dim.label}</span>
                <div className="flex-1">
                  <div className="h-2 rounded-full bg-gray-200">
                    <div
                      className={`h-2 rounded-full ${
                        s >= 80 ? "bg-green-500" : s >= 60 ? "bg-yellow-500" : "bg-red-500"
                      }`}
                      style={{ width: `${Math.max(s, 5)}%` }}
                    />
                  </div>
                </div>
                <span className="w-10 text-right text-sm font-medium text-gray-900">{s}%</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
