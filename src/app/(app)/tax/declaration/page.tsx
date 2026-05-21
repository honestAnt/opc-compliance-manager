export default function TaxDeclarationPage() {
  const currentPeriod = `${new Date().getFullYear()}年${new Date().getMonth() + 1}月`

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">税务申报</h1>

      <div className="flex gap-2 border-b border-gray-200">
        {["增值税", "企业所得税", "个人所得税"].map((tax) => (
          <button
            key={tax}
            className={`px-4 py-2 text-sm font-medium ${
              tax === "增值税"
                ? "border-b-2 border-[#165DFF] text-[#165DFF]"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tax}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{currentPeriod}申报期</p>
            <div className="mt-1 flex items-center gap-3">
              <span className="text-sm font-medium text-gray-400">未申报</span>
              <span className="text-sm text-gray-400">截止日期：{currentPeriod}月15日</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
              下载申报表
            </button>
            <button className="rounded-lg bg-[#FF7D00] px-4 py-2 text-sm font-medium text-white hover:bg-orange-600">
              一键申报
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 font-medium text-gray-900">申报表预览</h3>
        <div className="rounded-lg border bg-gray-50 p-6 text-center text-sm text-gray-400">
          请先生成申报表
        </div>
      </div>
    </div>
  )
}
