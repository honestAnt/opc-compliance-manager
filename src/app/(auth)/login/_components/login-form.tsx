"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

export function LoginForm() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [countdown, setCountdown] = useState(0)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [remember, setRemember] = useState(true)

  async function sendCode() {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setError("请输入正确的手机号")
      return
    }
    setError("")

    try {
      const res = await fetch("/api/v1/user/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      })
      if (!res.ok) throw new Error()
      setCountdown(60)
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } catch {
      setError("发送验证码失败，请稍后重试")
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!phone || !code) {
      setError("请填写手机号和验证码")
      return
    }

    setLoading(true)
    setError("")

    const result = await signIn("credentials", {
      phone,
      code,
      redirect: false,
    })

    if (result?.error) {
      setError("手机号或验证码错误")
      setLoading(false)
    } else {
      router.push("/dashboard")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">手机号</label>
        <div className="flex gap-2">
          <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm" defaultValue="+86">
            <option value="+86">+86</option>
          </select>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="请输入手机号"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF] focus:ring-1 focus:ring-[#165DFF]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">验证码</label>
        <div className="flex gap-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="请输入验证码"
            maxLength={6}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF] focus:ring-1 focus:ring-[#165DFF]"
          />
          <button
            type="button"
            onClick={sendCode}
            disabled={countdown > 0}
            className="w-32 rounded-lg border border-[#165DFF] px-3 py-2 text-sm font-medium text-[#165DFF] hover:bg-blue-50 disabled:border-gray-300 disabled:text-gray-400"
          >
            {countdown > 0 ? `${countdown}s` : "获取验证码"}
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-500">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="rounded border-gray-300 text-[#165DFF]"
        />
        记住我
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#FF7D00] py-2.5 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
      >
        {loading ? "登录中..." : "登录"}
      </button>
    </form>
  )
}
