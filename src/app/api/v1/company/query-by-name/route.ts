import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const name = searchParams.get("name")

  if (!name || name.length < 2) {
    return NextResponse.json({ code: 1001, message: "公司名称至少2个字符" }, { status: 400 })
  }

  // In production, query the national enterprise credit information system
  // For MVP, return mock data based on the search term
  return NextResponse.json({
    code: 0,
    message: "success",
    data: {
      name,
      creditCode: "91310115MA1K4XXX",
      legalPerson: "张三",
      registeredCapital: "100万人民币",
      establishDate: "2024-01-01",
      businessScope: "技术开发、技术服务、技术咨询、技术转让",
    },
  })
}
