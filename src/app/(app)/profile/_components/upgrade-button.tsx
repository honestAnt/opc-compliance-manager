"use client"

import { useState } from "react"

interface Plan {
  key: string
  name: string
  price: string
  features: string[]
}

export function UpgradeButton({ currentPlan }: { currentPlan: string }) {
  const [open, setOpen] = useState(false)
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState("")
  const [success, setSuccess] = useState("")

  async function openModal() {
    setOpen(true)
    if (plans.length === 0) {
      const res = await fetch("/api/v1/subscription/upgrade")
      const data = await res.json()
      if (data.code === 0) setPlans(data.data.plans)
    }
  }

  async function upgrade(planKey: string) {
    setLoading(planKey)
    const res = await fetch("/api/v1/subscription/upgrade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: planKey }),
    })
    const data = await res.json()
    setLoading("")
    if (data.code === 0) {
      setSuccess(`已升级为${data.data.planName}`)
      setTimeout(() => window.location.reload(), 1000)
    }
  }

  return (
    <>
      <button
        onClick={openModal}
        className="rounded-lg bg-[#FF7D00] px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
      >
        升级套餐
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">选择套餐</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {success && (
              <div className="mb-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">{success}</div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {plans.map((plan) => (
                <div
                  key={plan.key}
                  className={`rounded-xl border-2 p-5 ${
                    plan.key === currentPlan
                      ? "border-[#165DFF] bg-blue-50"
                      : "border-gray-200 hover:border-[#165DFF]"
                  }`}
                >
                  <h3 className="font-semibold text-gray-900">{plan.name}</h3>
                  <p className="mt-1 text-2xl font-bold text-[#165DFF]">{plan.price}</p>
                  <ul className="mt-3 space-y-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-1 text-xs text-gray-600">
                        <svg className="h-3 w-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => upgrade(plan.key)}
                    disabled={!!loading || plan.key === currentPlan}
                    className={`mt-4 w-full rounded-lg px-3 py-2 text-sm font-medium ${
                      plan.key === currentPlan
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                        : "bg-[#165DFF] text-white hover:bg-blue-600 disabled:opacity-50"
                    }`}
                  >
                    {plan.key === currentPlan ? "当前套餐" : loading === plan.key ? "处理中..." : "选择"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
