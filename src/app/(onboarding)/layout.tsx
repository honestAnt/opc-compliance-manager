export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-14 items-center border-b border-gray-200 bg-white px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-[#165DFF] text-sm font-bold text-white">
            O
          </div>
          <span className="font-semibold text-gray-900">OPC 合规管家</span>
        </div>
      </header>
      <main className="flex-1 bg-gray-50">
        <div className="mx-auto max-w-2xl px-6 py-10">{children}</div>
      </main>
    </div>
  )
}
