import Link from "next/link"
import { LoginForm } from "./_components/login-form"

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm">
      <h2 className="mb-8 text-2xl font-semibold text-gray-900">登录 OPC 一站式合规管家</h2>
      <LoginForm />
      <p className="mt-6 text-center text-sm text-gray-500">
        没有账号？
        <Link href="/register" className="text-[#165DFF] hover:underline">
          立即注册
        </Link>
      </p>
      <div className="mt-8 flex justify-center gap-4 text-xs text-gray-400">
        <Link href="#" className="hover:text-gray-600">
          隐私政策
        </Link>
        <Link href="#" className="hover:text-gray-600">
          用户协议
        </Link>
      </div>
    </div>
  )
}
