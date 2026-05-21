"use client"

import { useState, useEffect } from "react"

interface DocType {
  typeId: number; name: string; description: string; requiredFields: string[]
}

const FIELD_LABELS: Record<string, string> = {
  decisionContent: "决定内容", date: "日期", amount: "金额（元）", term: "期限（月）",
  interestRate: "年利率（%）", year: "年度", employeeName: "员工姓名", position: "职位",
  salary: "薪资（元）", startDate: "入职日期", clientName: "客户名称", serviceContent: "服务内容",
  counterparty: "对方名称", scope: "保密范围",
}

export function DocumentGenerator() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [docTypes, setDocTypes] = useState<DocType[]>([])
  const [selectedType, setSelectedType] = useState<DocType | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [companyId, setCompanyId] = useState("")

  useEffect(() => {
    fetch("/api/v1/document/types")
      .then((r) => r.json())
      .then((d) => { if (d.code === 0) setDocTypes(d.data) })
      .catch(() => {})
    fetch("/api/v1/company/list")
      .then((r) => r.json())
      .then((d) => {
        if (d.code === 0 && d.data?.list?.length > 0) {
          setCompanyId(d.data.list[0].id)
        }
      })
      .catch(() => {})
  }, [])

  function selectType(type: DocType) {
    setSelectedType(type)
    setFields({})
    setStep(2)
  }

  async function generate() {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/v1/document/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyId, typeId: selectedType?.typeId, fields }),
      })
      const data = await res.json()
      if (data.code === 0) {
        setContent(data.data.content)
        setStep(3)
      } else {
        setError(data.message || "生成失败")
      }
    } catch {
      setError("网络错误")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {error && <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>}

      {step === 1 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {docTypes.map((type) => (
            <button
              key={type.typeId}
              onClick={() => selectType(type)}
              className="rounded-xl border border-gray-200 bg-white p-5 text-left hover:border-[#165DFF] hover:shadow-sm"
            >
              <h3 className="font-medium text-gray-900">{type.name}</h3>
              <p className="mt-1 text-sm text-gray-500">{type.description}</p>
            </button>
          ))}
        </div>
      )}

      {step === 2 && selectedType && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-4 font-medium text-gray-900">{selectedType.name}</h3>
          <div className="space-y-4">
            {selectedType.requiredFields.map((field) => (
              <div key={field}>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  {FIELD_LABELS[field] || field}
                </label>
                <input
                  type="text"
                  value={fields[field] || ""}
                  onChange={(e) => setFields((p) => ({ ...p, [field]: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#165DFF]"
                />
              </div>
            ))}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">
                返回
              </button>
              <button
                onClick={generate}
                disabled={loading}
                className="rounded-lg bg-[#FF7D00] px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {loading ? "生成中..." : "生成文书"}
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && content && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-medium text-gray-900">文书预览</h3>
            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              >
                重新编辑
              </button>
              <button className="rounded-lg bg-[#FF7D00] px-4 py-2 text-sm font-medium text-white hover:bg-orange-600">
                在线签署
              </button>
            </div>
          </div>
          <pre className="max-w-none whitespace-pre-wrap rounded-lg border bg-gray-50 p-8 font-sans text-sm leading-relaxed text-gray-900">
            {content}
          </pre>
        </div>
      )}
    </div>
  )
}
