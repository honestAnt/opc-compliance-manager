"use client"

import { jsPDF } from "jspdf"

interface ReportData {
  score: number
  level: string
  createdAt: string
  dimensionScores: Record<string, number>
  companyName?: string
}

const DIM_LABELS: Record<string, string> = {
  governance: "公司治理",
  propertyMixing: "财产混同",
  contract: "合同风险",
  labor: "劳动用工",
  intellectualProperty: "知识产权",
  industryCommerceTax: "工商税务",
}

export function DownloadPDFButton({ data }: { data: ReportData }) {
  function generatePDF() {
    const doc = new jsPDF()
    const pageW = doc.internal.pageSize.getWidth()
    let y = 20

    doc.setFontSize(20)
    doc.text("OPC 一站式合规管家", pageW / 2, y, { align: "center" })
    y += 12

    doc.setFontSize(14)
    doc.text("风险体检报告", pageW / 2, y, { align: "center" })
    y += 10

    doc.setFontSize(10)
    doc.text(`生成时间：${new Date(data.createdAt).toLocaleString("zh-CN")}`, pageW / 2, y, { align: "center" })
    y += 8

    if (data.companyName) {
      doc.text(`公司名称：${data.companyName}`, pageW / 2, y, { align: "center" })
      y += 8
    }

    // Score section
    y += 5
    doc.setFillColor(245, 247, 250)
    doc.roundedRect(15, y, pageW - 30, 32, 4, 4, "F")

    doc.setFontSize(12)
    doc.text("综合风险评分", 20, y + 10)
    doc.setFontSize(28)
    const levelLabel = data.level === "low" ? "低风险" : data.level === "medium" ? "中风险" : "高风险"
    doc.setTextColor(
      data.level === "low" ? 34 : data.level === "medium" ? 234 : 239,
      data.level === "low" ? 197 : data.level === "medium" ? 179 : 68,
      data.level === "low" ? 94 : data.level === "medium" ? 8 : 68
    )
    doc.text(`${data.score}`, 20, y + 28)
    doc.setFontSize(12)
    doc.text("/ 100", 48, y + 28)
    doc.setFontSize(14)
    doc.text(levelLabel, pageW - 40, y + 18)
    doc.setTextColor(0, 0, 0)
    y += 42

    // Dimension scores
    doc.setFontSize(14)
    doc.text("各维度评分", 20, y)
    y += 10

    const dimensions = ["governance", "propertyMixing", "contract", "labor", "intellectualProperty", "industryCommerceTax"]
    for (const dim of dimensions) {
      const score = data.dimensionScores[dim] || 0
      const label = DIM_LABELS[dim] || dim

      doc.setFontSize(10)
      doc.text(label, 20, y + 4)

      // Progress bar background
      doc.setFillColor(229, 231, 235)
      doc.roundedRect(70, y, 100, 8, 2, 2, "F")

      // Progress bar fill
      const fillColor = score >= 80 ? [34, 197, 94] : score >= 60 ? [234, 179, 8] : [239, 68, 68]
      doc.setFillColor(fillColor[0], fillColor[1], fillColor[2])
      doc.roundedRect(70, y, Math.max(score, 2), 8, 2, 2, "F")

      doc.setFontSize(10)
      doc.text(`${score}%`, 180, y + 4)
      y += 14
    }

    // Footer
    y += 10
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text("本报告由 OPC 一站式合规管家自动生成，仅供参考，不构成法律意见。", pageW / 2, y, { align: "center" })

    doc.save(`风险体检报告-${new Date(data.createdAt).toISOString().slice(0, 10)}.pdf`)
  }

  return (
    <button
      onClick={generatePDF}
      className="flex items-center gap-2 rounded-lg border border-[#165DFF] px-4 py-2 text-sm font-medium text-[#165DFF] hover:bg-blue-50"
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      下载 PDF
    </button>
  )
}
