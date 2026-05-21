"use client"

import { useState } from "react"

interface SignButtonProps {
  documentId: string
  signStatus: string
}

export function SignButton({ documentId, signStatus }: SignButtonProps) {
  const [status, setStatus] = useState(signStatus)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSign() {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/v1/sign/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId }),
      })
      const data = await res.json()
      if (data.code === 0) {
        setStatus("pending")
      } else {
        setError(data.message || "发起签署失败")
      }
    } catch {
      setError("网络错误")
    } finally {
      setLoading(false)
    }
  }

  async function handleCancelSign() {
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`/api/v1/sign/status?documentId=${documentId}`)
      const data = await res.json()
      if (data.code === 0) {
        setStatus(data.data.status)
      }
    } catch {
      setError("查询状态失败")
    } finally {
      setLoading(false)
    }
  }

  if (status === "signed") {
    return <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">已签署</span>
  }

  if (status === "pending") {
    return (
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">签署中</span>
        <button
          onClick={handleCancelSign}
          disabled={loading}
          className="rounded-lg border border-gray-300 px-2 py-1 text-xs text-gray-500 hover:bg-gray-50"
        >
          {loading ? "查询中..." : "刷新状态"}
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-red-500">{error}</span>}
      <button
        onClick={handleSign}
        disabled={loading}
        className="rounded-lg bg-[#FF7D00] px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
      >
        {loading ? "发起中..." : "发起签署"}
      </button>
    </div>
  )
}
