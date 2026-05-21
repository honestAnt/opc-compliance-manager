import { NextResponse } from "next/server"

const documentTypes = [
  { typeId: 1, name: "股东决定 (通用版)", description: "用于公司重大事项决策", requiredFields: ["decisionContent", "date"] },
  { typeId: 2, name: "股东借款协议", description: "用于公司与股东之间的资金往来", requiredFields: ["amount", "term", "interestRate"] },
  { typeId: 3, name: "分红决议", description: "用于公司向股东分配利润", requiredFields: ["amount", "year", "date"] },
  { typeId: 4, name: "执行董事决定", description: "用于执行董事行使职权", requiredFields: ["decisionContent", "date"] },
  { typeId: 5, name: "监事决定", description: "用于监事行使监督职权", requiredFields: ["decisionContent", "date"] },
  { typeId: 6, name: "劳动合同 (标准版)", description: "用于公司与员工签订劳动合同", requiredFields: ["employeeName", "position", "salary", "startDate"] },
  { typeId: 7, name: "服务合同 (标准版)", description: "用于公司与客户签订服务合同", requiredFields: ["clientName", "serviceContent", "amount", "term"] },
  { typeId: 8, name: "保密协议", description: "用于保护公司商业秘密", requiredFields: ["counterparty", "scope", "term"] },
]

export async function GET() {
  return NextResponse.json({ code: 0, message: "success", data: documentTypes })
}
