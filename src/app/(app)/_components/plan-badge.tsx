import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"

export async function PlanBadge() {
  const session = await auth()

  const subscription = session?.user?.id
    ? await prisma.subscription.findUnique({ where: { userId: session.user.id } })
    : null

  const plan = subscription?.plan || "free"
  const planLabel =
    plan === "free" ? "免费版" :
    plan === "basic" ? "基础版" :
    plan === "professional" ? "专业版" : "企业版"

  return (
    <div className="mb-2 rounded bg-blue-50 px-3 py-2 text-xs">
      <span className="font-medium text-[#165DFF]">{planLabel}</span>
      {plan === "free" && (
        <Link href="/profile" className="ml-2 text-gray-500 hover:text-[#165DFF]">
          升级 »
        </Link>
      )}
    </div>
  )
}
