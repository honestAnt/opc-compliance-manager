import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { generateUploadUrl } from "@/lib/s3"
import { prisma } from "@/lib/prisma"
import { v4 as uuidv4 } from "uuid"

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ code: 401, message: "未登录" }, { status: 401 })
  }

  const { fileName, contentType, fileSize, companyId, categoryId } = await request.json()

  if (!fileName || !contentType || !companyId) {
    return NextResponse.json({ code: 1001, message: "参数不完整" }, { status: 400 })
  }

  const extension = fileName.split(".").pop() || "bin"
  const key = `companies/${companyId}/${uuidv4()}.${extension}`

  let uploadUrl: string
  try {
    uploadUrl = await generateUploadUrl(key, contentType)
  } catch {
    // S3 not available - return mock upload URL for dev
    uploadUrl = `/api/v1/archive/upload-direct?key=${encodeURIComponent(key)}`
  }

  const file = await prisma.file.create({
    data: {
      companyId,
      categoryId: categoryId || 5,
      name: fileName,
      url: key,
      size: fileSize || 0,
      mimeType: contentType,
    },
  })

  return NextResponse.json({
    code: 0,
    message: "预签名URL已生成",
    data: { fileId: file.id, uploadUrl, fileKey: key },
  })
}
