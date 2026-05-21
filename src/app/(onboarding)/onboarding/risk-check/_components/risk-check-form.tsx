"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

const questions = [
  { id: 1, text: "你的公司是否每年进行财务审计？" },
  { id: 2, text: "你是否用个人账户收取过公司款项？" },
  { id: 3, text: "公司账户向你转账时是否有明确备注？" },
  { id: 4, text: "公司与你之间的借款是否有书面协议？" },
  { id: 5, text: "重大决策是否有书面的股东决定？" },
  { id: 6, text: "是否按时报送工商年报？" },
  { id: 7, text: "是否按时申报纳税？" },
  { id: 8, text: "是否与员工签订了劳动合同？" },
  { id: 9, text: "是否为员工缴纳了社保？" },
  { id: 10, text: "是否注册了公司商标？" },
]

export function RiskCheckForm() {
  const router = useRouter()
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const allAnswered = Object.keys(answers).length === questions.length

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!allAnswered) return

    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/v1/risk/first-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: Object.entries(answers).map(([questionId, answer]) => ({
            questionId: Number(questionId),
            answer,
          })),
        }),
      })
      const data = await res.json()
      if (data.code === 0) {
        router.push(`/risk/report?id=${data.data.reportId}`)
      } else {
        setError(data.message || "检测失败")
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

      {questions.map((q) => (
        <div key={q.id} className="rounded-lg border border-gray-200 p-4">
          <p className="mb-3 text-sm font-medium text-gray-900">
            {q.id}. {q.text}
          </p>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`q${q.id}`}
                value="yes"
                checked={answers[q.id] === "yes"}
                onChange={() =>
                  setAnswers((prev) => ({ ...prev, [q.id]: "yes" }))
                }
                className="text-[#165DFF]"
              />
              是
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`q${q.id}`}
                value="no"
                checked={answers[q.id] === "no"}
                onChange={() =>
                  setAnswers((prev) => ({ ...prev, [q.id]: "no" }))
                }
                className="text-[#165DFF]"
              />
              否
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`q${q.id}`}
                value="unknown"
                checked={answers[q.id] === "unknown"}
                onChange={() =>
                  setAnswers((prev) => ({ ...prev, [q.id]: "unknown" }))
                }
                className="text-[#165DFF]"
              />
              不确定
            </label>
          </div>
        </div>
      ))}

      <button
        type="submit"
        disabled={!allAnswered || loading}
        className="w-full rounded-lg bg-[#165DFF] py-2.5 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
      >
        {loading ? "生成报告中..." : "生成报告"}
      </button>
    </form>
  )
}
