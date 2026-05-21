import Link from "next/link"
import { RegisterForm } from "./_components/register-form"

export default function RegisterPage() {
  return (
    <div className="w-full max-w-sm">
      <h2 className="mb-8 text-2xl font-semibold text-gray-900">注册 OPC 一站式合规管家</h2>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-gray-500">
        已有账号？
        <Link href="/login" className="text-[#165DFF] hover:underline">
          立即登录
        </Link>
      </p>
    </div>
  )
}
