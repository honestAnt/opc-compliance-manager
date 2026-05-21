"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

export function RegisterForm() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [countdown, setCountdown] = useState(0)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [agreed, setAgreed] = useState(false)

  const passwordStrength = getStrength(password)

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
      if (!res.ok) {
        const data = await res.json()
        setError(data.message || "发送失败")
        return
      }
      setCountdown(60)
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) { clearInterval(timer); return 0 }
          return prev - 1
        })
      }, 1000)
    } catch {
      setError("发送验证码失败，请稍后重试")
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!phone || !code || !password) {
      setError("请填写所有必填字段")
      return
    }
    if (password !== confirmPassword) {
      setError("两次输入的密码不一致")
      return
    }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      setError("密码要求8-20位，包含字母和数字")
      return
    }
    if (!agreed) {
      setError("请阅读并同意用户协议和隐私政策")
      return
    }

    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/v1/user/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code, password }),
      })
      const data = await res.json()
      if (data.code !== 0) {
        setError(data.message || "注册失败")
        setLoading(false)
        return
      }

      await signIn("credentials", { phone, code, redirect: false })
      router.push("/onboarding/company")
    } catch {
      setError("注册失败，请稍后重试")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>}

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

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">密码</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="8-20位，包含字母和数字"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF] focus:ring-1 focus:ring-[#165DFF]"
        />
        {password && (
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1 flex-1 rounded-full bg-gray-200">
              <div
                className={`h-1 rounded-full ${
                  passwordStrength === "weak" ? "w-1/3 bg-red-500" :
                  passwordStrength === "medium" ? "w-2/3 bg-yellow-500" :
                  "w-full bg-green-500"
                }`}
              />
            </div>
            <span className="text-xs text-gray-400">
              {passwordStrength === "weak" ? "弱" : passwordStrength === "medium" ? "中" : "强"}
            </span>
          </div>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">确认密码</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="请再次输入密码"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF] focus:ring-1 focus:ring-[#165DFF]"
        />
        {confirmPassword && password !== confirmPassword && (
          <p className="mt-1 text-xs text-red-500">两次输入的密码不一致</p>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-500">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="rounded border-gray-300 text-[#165DFF]"
        />
        我已阅读并同意《用户协议》和《隐私政策》
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#FF7D00] py-2.5 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
      >
        {loading ? "注册中..." : "注册"}
      </button>
    </form>
  )
}

function getStrength(pw: string): "weak" | "medium" | "strong" {
  if (pw.length < 8) return "weak"
  let score = 0
  if (/[a-zA-Z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^a-zA-Z0-9]/.test(pw)) score++
  if (pw.length >= 12) score++
  if (score <= 1) return "weak"
  if (score <= 2) return "medium"
  return "strong"
}
