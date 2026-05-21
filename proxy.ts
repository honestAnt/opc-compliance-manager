import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function proxy(request: NextRequest) {
  const session = await auth()

  const { pathname } = request.nextUrl
  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register")
  const isPublic = pathname.startsWith("/api/")

  if (isPublic) {
    return NextResponse.next()
  }

  if (!session && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico|public).*)",
}
