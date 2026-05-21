import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "OPC 一站式合规管家",
  description: "专为一人有限责任公司打造的全生命周期合规管理 SaaS 平台",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  )
}
