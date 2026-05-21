"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { SignButton } from "./_components/sign-button"

interface Document {
  id: string
  name: string
  content: string
  typeId: number
  signStatus: string
  createdAt: string
  updatedAt: string
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((l) => l.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

export default function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [document, setDocument] = useState<Document | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const fetchDoc = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/document/${id}`)
      const data = await res.json()
      if (data.code === 0) {
        setDocument(data.data)
        setContent(stripHtml(data.data.content))
      }
    } catch {
      setError("加载文书失败")
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchDoc()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function save() {
    if (!content.trim()) return
    setSaving(true)
    setError("")
    try {
      const res = await fetch(`/api/v1/document/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      })
      const data = await res.json()
      if (data.code === 0) {
        setEditing(false)
        fetchDoc()
      } else {
        setError(data.message || "保存失败")
      }
    } catch {
      setError("网络错误")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#165DFF] border-t-transparent" />
      </div>
    )
  }

  if (!document) {
    return (
      <div className="py-20 text-center">
        <p className="text-gray-500">文书不存在或已被删除</p>
        <Link href="/governance/documents" className="mt-4 inline-block text-[#165DFF] hover:underline">
          返回文书列表
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/governance/documents"
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-semibold text-gray-900">{document.name}</h1>
          <SignButton documentId={document.id} signStatus={document.signStatus} />
        </div>
        <div className="flex gap-2">
          {editing ? (
            <>
              <button
                onClick={() => { setEditing(false); setContent(document.content) }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="rounded-lg bg-[#165DFF] px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
              >
                {saving ? "保存中..." : "保存"}
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="rounded-lg border border-[#165DFF] px-4 py-2 text-sm font-medium text-[#165DFF] hover:bg-blue-50"
            >
              编辑
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-6 py-3">
          <div className="flex gap-4 text-xs text-gray-400">
            <span>创建时间：{new Date(document.createdAt).toLocaleString("zh-CN")}</span>
            <span>更新时间：{new Date(document.updatedAt).toLocaleString("zh-CN")}</span>
          </div>
        </div>

        <div className="p-6">
          {editing ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[500px] w-full rounded-lg border border-gray-200 p-4 font-mono text-sm leading-relaxed outline-none focus:border-[#165DFF] focus:ring-1 focus:ring-[#165DFF]"
              placeholder="编辑文书内容..."
            />
          ) : (
            <pre className="max-w-none whitespace-pre-wrap rounded-lg border border-gray-100 bg-white p-8 font-sans text-sm leading-relaxed text-gray-900">
              {stripHtml(document.content)}
            </pre>
          )}
        </div>
      </div>
    </div>
  )
}
