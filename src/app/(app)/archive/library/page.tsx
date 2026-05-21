import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const CATEGORIES: Record<number, string> = {
  1: "公司资质文件", 2: "法律文书", 3: "财务文件", 4: "工商税务文件", 5: "其他文件",
}

export default async function ArchiveLibraryPage() {
  const session = await auth()
  const company = await prisma.company.findFirst({
    where: { userId: session?.user?.id },
    orderBy: { createdAt: "desc" },
  })

  const files = company
    ? await prisma.file.findMany({
        where: { companyId: company.id },
        orderBy: { createdAt: "desc" },
        take: 100,
      })
    : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">电子档案库</h1>
        <button className="rounded-lg bg-[#165DFF] px-4 py-2 text-sm font-medium text-white hover:bg-blue-600">
          上传文件
        </button>
      </div>

      <div className="flex gap-4">
        <input
          type="text"
          placeholder="搜索文件..."
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-[#165DFF]"
        />
        <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
          <option value="">全部分类</option>
          {Object.entries(CATEGORIES).map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </div>

      {files.length === 0 ? (
        <div className="rounded-xl bg-white p-12 text-center text-gray-400">
          <p className="text-lg">暂无文件</p>
          <p className="mt-2 text-sm">上传你的第一份文件开始管理</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {files.map((file) => (
            <div key={file.id} className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#165DFF]">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-400">
                    {CATEGORIES[file.categoryId] || "其他"} · {formatSize(file.size)} · {new Date(file.createdAt).toLocaleDateString("zh-CN")}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}
