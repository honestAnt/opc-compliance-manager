import Link from "next/link"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function DocumentsPage() {
  const session = await auth()
  const company = await prisma.company.findFirst({
    where: { userId: session?.user?.id },
    orderBy: { createdAt: "desc" },
  })

  const documents = company
    ? await prisma.document.findMany({
        where: { companyId: company.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      })
    : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">法律文书</h1>
        <Link
          href="/governance/documents/generate"
          className="rounded-lg bg-[#165DFF] px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          生成文书
        </Link>
      </div>

      {documents.length === 0 ? (
        <div className="rounded-xl bg-white p-12 text-center text-gray-400">
          <p className="text-lg">暂无法律文书</p>
          <p className="mt-2 text-sm">点击"生成文书"创建你的第一份法律文书</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left text-sm text-gray-500">
                <th className="px-6 py-3 font-medium">文书名称</th>
                <th className="px-6 py-3 font-medium">签署状态</th>
                <th className="px-6 py-3 font-medium">生成时间</th>
                <th className="px-6 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id} className="border-b border-gray-100 text-sm">
                  <td className="px-6 py-4 font-medium text-gray-900">{doc.name}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${
                      doc.signStatus === "signed" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {doc.signStatus === "signed" ? "已签署" : "未签署"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(doc.createdAt).toLocaleDateString("zh-CN")}
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/governance/documents/${doc.id}`} className="text-[#165DFF] hover:underline">
                      查看
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
