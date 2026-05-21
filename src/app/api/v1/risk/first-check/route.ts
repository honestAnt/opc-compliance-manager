import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const WEIGHTS: Record<number, { yes: number; no: number; unknown: number }> = {
  1: { yes: 10, no: 0, unknown: 3 },
  2: { yes: 0, no: 10, unknown: 3 },
  3: { yes: 10, no: 0, unknown: 3 },
  4: { yes: 10, no: 0, unknown: 3 },
  5: { yes: 10, no: 0, unknown: 3 },
  6: { yes: 10, no: 0, unknown: 3 },
  7: { yes: 10, no: 0, unknown: 3 },
  8: { yes: 10, no: 0, unknown: 3 },
  9: { yes: 10, no: 0, unknown: 3 },
  10: { yes: 10, no: 0, unknown: 3 },
}

const RISK_TEMPLATES: Record<number, { description: string; consequence: string; suggestion: string; type: string }> = {
  1: { type: "propertyMixing", description: "未每年进行财务审计", consequence: "无法证明财产独立，可能承担无限连带责任", suggestion: "立即联系会计师事务所进行年度审计" },
  2: { type: "propertyMixing", description: "用个人账户收取公司款项", consequence: "构成财产混同，导致公司法人资格被否认", suggestion: "开设独立公司账户，所有公司款项通过公司账户收取" },
  3: { type: "propertyMixing", description: "公司转账无明确备注", consequence: "无法证明资金往来的商业目的", suggestion: "每次转账都在备注中注明具体用途" },
  4: { type: "propertyMixing", description: "公司与股东借款无书面协议", consequence: "无法证明借款关系的真实性", suggestion: "每笔借款都签署书面借款协议" },
  5: { type: "governance", description: "重大决策无书面股东决定", consequence: "违反公司法规定，决策效力存疑", suggestion: "所有重大决策形成书面股东决定" },
  6: { type: "industryCommerceTax", description: "未按时报送工商年报", consequence: "被列入经营异常名录，影响企业信用", suggestion: "每年1-6月按时报送工商年报" },
  7: { type: "industryCommerceTax", description: "未按时申报纳税", consequence: "产生滞纳金和罚款，影响纳税信用", suggestion: "设置纳税申报提醒，按时完成申报" },
  8: { type: "labor", description: "未与员工签订劳动合同", consequence: "面临双倍工资处罚", suggestion: "员工入职一个月内签订书面劳动合同" },
  9: { type: "labor", description: "未为员工缴纳社保", consequence: "面临行政处罚和滞纳金", suggestion: "依法为员工缴纳社会保险" },
  10: { type: "intellectualProperty", description: "未注册公司商标", consequence: "商标被他人抢注，影响品牌价值", suggestion: "尽快申请商标注册" },
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { answers } = await request.json()
  if (!Array.isArray(answers) || answers.length !== 10) {
    return NextResponse.json({ code: 1001, message: "请回答所有问题" }, { status: 400 })
  }

  const company = await prisma.company.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  })
  if (!company) {
    return NextResponse.json({ code: 1004, message: "请先添加公司" }, { status: 400 })
  }

  let totalScore = 0
  const highRisks: Array<{ description: string; consequence: string; suggestion: string; type: string }> = []
  const dimensionScores: Record<string, number> = {
    governance: 0, propertyMixing: 0, contract: 0, labor: 0, intellectualProperty: 0, industryCommerceTax: 0,
  }

  for (const a of answers) {
    const weight = WEIGHTS[a.questionId]
    const score = weight ? weight[a.answer as keyof typeof weight] : 5
    totalScore += score * 10

    if (a.answer !== "yes") {
      const template = RISK_TEMPLATES[a.questionId]
      if (template) {
        const level = a.answer === "no" ? "high" : "medium"
        highRisks.push({ ...template })

        await prisma.risk.create({
          data: {
            companyId: company.id,
            type: template.type,
            level,
            description: template.description,
            consequence: template.consequence,
            suggestion: template.suggestion,
          },
        })

        if (dimensionScores[template.type] !== undefined) {
          dimensionScores[template.type] += a.answer === "no" ? 0 : 5
        }
      }
    } else {
      const template = RISK_TEMPLATES[a.questionId]
      if (template && dimensionScores[template.type] !== undefined) {
        dimensionScores[template.type] += 10
      }
    }
  }

  // Normalize score to 0-100
  totalScore = Math.min(100, Math.max(0, totalScore / 10))

  const level = totalScore >= 80 ? "low" : totalScore >= 60 ? "medium" : "high"

  const report = await prisma.riskReport.create({
    data: {
      companyId: company.id,
      score: totalScore,
      level,
      answers,
      dimensionScores,
    },
  })

  return NextResponse.json({
    code: 0,
    message: "体检完成",
    data: { reportId: report.id, score: totalScore, level, highRisks },
  })
}
