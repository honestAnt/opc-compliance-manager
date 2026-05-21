import { prisma } from "@/lib/prisma"

export interface Alert {
  id: string
  type: "risk" | "deadline" | "annualReport" | "signPending"
  level: "high" | "medium" | "low"
  title: string
  description: string
  link?: string
  createdAt: Date
}

export async function getAlerts(userId: string): Promise<Alert[]> {
  const alerts: Alert[] = []

  const company = await prisma.company.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })

  if (!company) return alerts

  // 1. Unresolved high/medium risks
  const highRisks = await prisma.risk.findMany({
    where: { companyId: company.id, status: "pending", level: "high" },
    take: 5,
  })
  for (const risk of highRisks) {
    alerts.push({
      id: `risk-${risk.id}`,
      type: "risk",
      level: "high",
      title: risk.description,
      description: risk.suggestion || "建议尽快处理",
      link: "/risk/dashboard",
      createdAt: risk.createdAt,
    })
  }

  const mediumRisks = await prisma.risk.findMany({
    where: { companyId: company.id, status: "pending", level: "medium" },
    take: 5,
  })
  for (const risk of mediumRisks) {
    alerts.push({
      id: `risk-${risk.id}`,
      type: "risk",
      level: "medium",
      title: risk.description,
      description: risk.suggestion || "建议尽快处理",
      link: "/risk/dashboard",
      createdAt: risk.createdAt,
    })
  }

  // 2. Upcoming compliance deadlines (within 7 days)
  const now = new Date()
  const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const upcomingEvents = await prisma.calendarEvent.findMany({
    where: {
      companyId: company.id,
      dueDate: { gte: now, lte: sevenDaysLater },
      status: "pending",
    },
    orderBy: { dueDate: "asc" },
    take: 5,
  })
  for (const event of upcomingEvents) {
    const daysLeft = Math.ceil((event.dueDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
    alerts.push({
      id: `deadline-${event.id}`,
      type: "deadline",
      level: daysLeft <= 3 ? "high" : "medium",
      title: event.title,
      description: `截止日期：${event.dueDate.toLocaleDateString("zh-CN")}（剩余 ${daysLeft} 天）`,
      link: "/governance/calendar",
      createdAt: event.createdAt,
    })
  }

  // 3. Missing current year annual report
  const currentYear = now.getFullYear()
  const existingReport = await prisma.annualReport.findFirst({
    where: { companyId: company.id, year: currentYear },
  })
  if (!existingReport) {
    alerts.push({
      id: `annualReport-${currentYear}`,
      type: "annualReport",
      level: now.getMonth() >= 3 ? "high" : "medium", // April+ is high priority
      title: `${currentYear}年度工商年报未报送`,
      description: "请于6月30日前完成报送，逾期将被列入经营异常名录",
      link: "/industry-commerce/annual-report",
      createdAt: now,
    })
  }

  // 4. Pending signatures (unsigned documents)
  const pendingSigns = await prisma.document.findMany({
    where: { companyId: company.id, signStatus: "pending" },
    take: 5,
  })
  for (const doc of pendingSigns) {
    alerts.push({
      id: `sign-${doc.id}`,
      type: "signPending",
      level: "medium",
      title: `"${doc.name}"等待签署`,
      description: "该文书已发起签署，请尽快完成",
      link: `/governance/documents/${doc.id}`,
      createdAt: doc.updatedAt,
    })
  }

  // Sort by level priority (high first), then by date (newest first)
  const levelOrder = { high: 0, medium: 1, low: 2 }
  alerts.sort((a, b) => {
    if (levelOrder[a.level] !== levelOrder[b.level]) return levelOrder[a.level] - levelOrder[b.level]
    return b.createdAt.getTime() - a.createdAt.getTime()
  })

  return alerts
}
