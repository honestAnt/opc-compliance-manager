import Link from "next/link"
import { CompanyForm } from "./_components/company-form"

export default function OnboardingCompanyPage() {
  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#165DFF] text-xs text-white">
            1
          </span>
          <span className="font-medium text-gray-900">填写公司信息</span>
          <span className="mx-2 text-gray-300">→</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs text-gray-500">
            2
          </span>
          <span className="text-gray-400">完成引导</span>
        </div>
      </div>

      <h2 className="mb-2 text-xl font-semibold text-gray-900">添加你的第一家公司</h2>
      <p className="mb-8 text-sm text-gray-500">填写公司信息，系统将自动从工商系统获取并填充基本信息</p>

      <CompanyForm />

      <p className="mt-4 text-center">
        <Link href="/dashboard" className="text-sm text-gray-400 hover:text-gray-600">
          跳过，稍后添加
        </Link>
      </p>
    </div>
  )
}
