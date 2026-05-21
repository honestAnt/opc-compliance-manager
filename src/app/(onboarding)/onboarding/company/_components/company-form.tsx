"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export function CompanyForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    name: "",
    creditCode: "",
    legalPerson: "",
    registeredCapital: "",
    establishDate: "",
    businessScope: "",
  })
  const [searching, setSearching] = useState(false)

  async function searchCompany() {
    if (form.name.length < 3) return
    setSearching(true)
    try {
      const res = await fetch(`/api/v1/company/query-by-name?name=${encodeURIComponent(form.name)}`)
      const data = await res.json()
      if (data.code === 0 && data.data) {
        setForm((prev) => ({
          ...prev,
          creditCode: data.data.creditCode || "",
          legalPerson: data.data.legalPerson || "",
          registeredCapital: data.data.registeredCapital || "",
          establishDate: data.data.establishDate || "",
          businessScope: data.data.businessScope || "",
        }))
      }
    } catch {
      // Silently fail - user can fill manually
    } finally {
      setSearching(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.creditCode || !form.legalPerson) {
      setError("请填写公司名称、统一社会信用代码和法定代表人")
      return
    }
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/v1/company/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.code === 0) {
        router.push("/onboarding/risk-check")
      } else {
        setError(data.message || "添加失败")
      }
    } catch {
      setError("网络错误，请稍后重试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
      {error && <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>}

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">公司名称 *</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            onBlur={searchCompany}
            placeholder="请输入公司全称"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF]"
          />
          {searching && <span className="text-sm text-gray-400">搜索中...</span>}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">统一社会信用代码 *</label>
        <input
          type="text"
          value={form.creditCode}
          onChange={(e) => setForm((p) => ({ ...p, creditCode: e.target.value }))}
          placeholder="自动填充"
          className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">法定代表人 *</label>
        <input
          type="text"
          value={form.legalPerson}
          onChange={(e) => setForm((p) => ({ ...p, legalPerson: e.target.value }))}
          placeholder="自动填充"
          className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">注册资本</label>
          <input
            type="text"
            value={form.registeredCapital}
            onChange={(e) => setForm((p) => ({ ...p, registeredCapital: e.target.value }))}
            placeholder="自动填充"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">成立日期</label>
          <input
            type="date"
            value={form.establishDate}
            onChange={(e) => setForm((p) => ({ ...p, establishDate: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">经营范围</label>
        <textarea
          value={form.businessScope}
          onChange={(e) => setForm((p) => ({ ...p, businessScope: e.target.value }))}
          placeholder="自动填充"
          rows={3}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF]"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">营业执照</label>
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-8 text-sm text-gray-400">
          拖拽文件到此处或点击上传
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#FF7D00] py-2.5 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
      >
        {loading ? "保存中..." : "下一步"}
      </button>
    </form>
  )
}
