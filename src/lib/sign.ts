/**
 * 电子签名服务 — MVP 使用模拟模式，后续接入法大大 API
 *
 * 签署状态流转: unsigned → pending → signed / cancelled
 */

interface SignRequest {
  documentId: string
  signerName: string
  signerPhone: string
}

interface SignResult {
  signId: string
  status: "pending" | "signed" | "cancelled"
  signUrl?: string
}

// 模拟签署 — 生产环境替换为法大大 API 调用
export async function requestSignature(params: SignRequest): Promise<SignResult> {
  const signId = `sign_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`

  // 模拟：法大大 API 返回签署页面 URL
  const signUrl = `${process.env.NEXTAUTH_URL}/sign/${signId}`

  return { signId, status: "pending", signUrl }
}

// 查询签署状态 — 生产环境调用法大大查询接口
export async function querySignStatus(signId: string): Promise<Pick<SignResult, "status">> {
  // 模拟：30秒后自动变为已签署
  const elapsed = Date.now() - parseInt(signId.split("_")[1] || "0")
  const status = elapsed > 30000 ? "signed" : "pending"
  return { status }
}

// 取消签署
export async function cancelSignature(signId: string): Promise<{ success: boolean }> {
  return { success: true }
}
