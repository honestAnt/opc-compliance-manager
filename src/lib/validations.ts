import { z } from "zod"

export const phoneSchema = z.string().regex(/^1[3-9]\d{9}$/, "请输入正确的手机号")

export const passwordSchema = z
  .string()
  .min(8, "密码至少8位")
  .max(20, "密码最多20位")
  .regex(/[a-zA-Z]/, "密码必须包含字母")
  .regex(/\d/, "密码必须包含数字")

export const companySchema = z.object({
  name: z.string().min(2, "公司名称至少2个字符"),
  creditCode: z.string().regex(/^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/, "统一社会信用代码格式错误"),
  legalPerson: z.string().min(1, "法定代表人不能为空"),
  registeredCapital: z.string().optional(),
  establishDate: z.string().optional(),
  businessScope: z.string().optional(),
  bankAccountInfo: z.string().optional(),
})
