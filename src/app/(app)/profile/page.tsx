import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function ProfilePage() {
  const session = await auth()
  const user = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id } })
    : null

  const subscription = user
    ? await prisma.subscription.findUnique({ where: { userId: user.id } })
    : null

  const planLabel = !subscription ? "免费版" :
    subscription.plan === "free" ? "免费版" :
    subscription.plan === "basic" ? "基础版" :
    subscription.plan === "professional" ? "专业版" : "企业版"

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">个人中心</h1>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 font-medium text-gray-900">个人信息</h3>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-500">手机号</label>
            <p className="text-sm text-gray-900">{user?.phone || "-"}</p>
          </div>
          <div>
            <label className="text-sm text-gray-500">昵称</label>
            <p className="text-sm text-gray-900">{user?.name || "未设置"}</p>
          </div>
          <div>
            <label className="text-sm text-gray-500">注册时间</label>
            <p className="text-sm text-gray-900">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("zh-CN") : "-"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 font-medium text-gray-900">订阅管理</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">当前套餐</p>
            <p className="mt-1 text-lg font-semibold text-[#165DFF]">{planLabel}</p>
            {subscription?.expireTime && (
              <p className="text-xs text-gray-400">
                到期时间：{new Date(subscription.expireTime).toLocaleDateString("zh-CN")}
              </p>
            )}
          </div>
          <button className="rounded-lg bg-[#FF7D00] px-4 py-2 text-sm font-medium text-white hover:bg-orange-600">
            升级套餐
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 font-medium text-gray-900">账号安全</h3>
        <div className="space-y-3">
          <button className="w-full rounded-lg border border-gray-300 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
            修改密码
          </button>
          <button className="w-full rounded-lg border border-gray-300 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
            绑定微信
          </button>
          <button className="w-full rounded-lg border border-red-200 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
            注销账号
          </button>
        </div>
      </div>
    </div>
  )
}
