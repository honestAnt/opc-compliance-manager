import Link from "next/link"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function AnnualReportPage() {
  const session = await auth()
  const company = await prisma.company.findFirst({
    where: { userId: session?.user?.id },
    orderBy: { createdAt: "desc" },
  })

  const reports = company
    ? await prisma.annualReport.findMany({
        where: { companyId: company.id },
        orderBy: { year: "desc" },
      })
    : []

  const currentYear = new Date().getFullYear()
  const currentReport = reports.find((r) => r.year === currentYear)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">工商年报</h1>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{currentYear}年度工商年报</p>
            <div className="mt-1 flex items-center gap-3">
              <span className={`text-sm font-medium ${
                currentReport?.status === "submitted"
                  ? "text-green-600"
                  : currentReport?.status === "draft"
                  ? "text-yellow-600"
                  : "text-gray-400"
              }`}>
                {currentReport?.status === "submitted" ? "已提交" : currentReport?.status === "draft" ? "草稿" : "未开始"}
              </span>
              <span className="text-sm text-gray-400">截止日期：{currentYear}年6月30日</span>
            </div>
          </div>
          {currentReport ? (
            <Link
              href={`/industry-commerce/annual-report/${currentReport.id}`}
              className="rounded-lg bg-[#165DFF] px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
            >
              继续填报
            </Link>
          ) : (
            <Link
              href="#"
              className="rounded-lg bg-[#FF7D00] px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
            >
              开始填报
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="font-medium text-gray-900">历史年报</h3>
        </div>
        {reports.length === 0 ? (
          <div className="p-12 text-center text-gray-400">暂无历史年报</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left text-sm text-gray-500">
                <th className="px-6 py-3 font-medium">年度</th>
                <th className="px-6 py-3 font-medium">状态</th>
                <th className="px-6 py-3 font-medium">提交时间</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id} className="border-b border-gray-100 text-sm">
                  <td className="px-6 py-4 font-medium text-gray-900">{r.year}年</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${
                      r.status === "submitted" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {r.status === "submitted" ? "已提交" : "草稿"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {r.submitTime ? new Date(r.submitTime).toLocaleDateString("zh-CN") : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
