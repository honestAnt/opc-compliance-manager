import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const TEMPLATES: Record<number, (fields: Record<string, string>, company: { name: string; legalPerson: string }) => string> = {
  1: (f, c) => `<div><h2>${c.name}</h2><h3>股东决定</h3><p>${f.date || "____年__月__日"}，${c.name}（以下简称"公司"）股东${c.legalPerson}作出如下决定：</p><p>${f.decisionContent || "______________________________"}</p><p>股东签字：____________</p><p>日期：${f.date || "____年__月__日"}</p></div>`,
  2: (f, c) => `<div><h2>股东借款协议</h2><p>出借人：${c.legalPerson}</p><p>借款人：${c.name}</p><p>借款金额：人民币 ${f.amount || "______"} 元</p><p>借款期限：${f.term || "______"} 个月</p><p>年利率：${f.interestRate || "______"} %</p><p>本协议旨在明确双方权利义务，确保资金往来合法合规，证明公司财产与股东个人财产相互独立。</p><p>出借人签字：____________</p><p>借款人盖章：____________</p><p>日期：${f.date || "____年__月__日"}</p></div>`,
  3: (f, c) => `<div><h2>${c.name}</h2><h3>分红决议</h3><p>${f.date || "____年__月__日"}，股东${c.legalPerson}就${f.year || "______"}年度利润分配作出如下决议：</p><p>分红金额：人民币 ${f.amount || "______"} 元</p><p>股东签字：____________</p><p>日期：${f.date || "____年__月__日"}</p></div>`,
}

const DOC_NAMES: Record<number, string> = {
  1: "股东决定", 2: "股东借款协议", 3: "分红决议", 4: "执行董事决定", 5: "监事决定", 6: "劳动合同", 7: "服务合同", 8: "保密协议",
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { companyId: cid, typeId, fields } = await request.json()

  let companyId = cid
  if (!companyId) {
    const company = await prisma.company.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    })
    if (!company) {
      return NextResponse.json({ code: 1004, message: "请先添加公司" }, { status: 400 })
    }
    companyId = company.id
  }

  if (!companyId || !typeId || !fields) {
    return NextResponse.json({ code: 1001, message: "参数不完整" }, { status: 400 })
  }

  const company = await prisma.company.findFirst({
    where: { id: companyId, userId: session.user.id },
  })
  if (!company) {
    return NextResponse.json({ code: 1004, message: "公司不存在" }, { status: 404 })
  }

  const templateFn = TEMPLATES[typeId as number]
  let content: string
  if (templateFn) {
    content = templateFn(fields, { name: company.name, legalPerson: company.legalPerson })
  } else {
    content = `<div><h2>${DOC_NAMES[typeId as number] || "法律文书"}</h2><p>${company.name}</p><p>生成日期：${new Date().toLocaleDateString("zh-CN")}</p></div>`
  }

  const doc = await prisma.document.create({
    data: {
      companyId,
      typeId,
      name: DOC_NAMES[typeId as number] || "法律文书",
      content,
    },
  })

  return NextResponse.json({
    code: 0,
    message: "文书生成成功",
    data: { documentId: doc.id, content },
  })
}
