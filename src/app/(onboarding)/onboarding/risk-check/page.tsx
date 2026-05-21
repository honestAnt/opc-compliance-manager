import { RiskCheckForm } from "./_components/risk-check-form"

export default function OnboardingRiskCheckPage() {
  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs text-gray-500">
            1
          </span>
          <span className="text-gray-400">填写公司信息</span>
          <span className="mx-2 text-gray-300">→</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#165DFF] text-xs text-white">
            2
          </span>
          <span className="font-medium text-gray-900">完成引导</span>
        </div>
      </div>

      <h2 className="mb-2 text-xl font-semibold text-gray-900">快速检测你的公司合规风险</h2>
      <p className="mb-8 text-sm text-gray-500">回答 10 个简单问题，3 分钟生成你的专属风险报告</p>

      <RiskCheckForm />
    </div>
  )
}
