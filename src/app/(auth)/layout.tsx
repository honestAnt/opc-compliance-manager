export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-[#165DFF] p-12 text-white lg:flex">
        <div>
          <h1 className="text-2xl font-bold">OPC 一站式合规管家</h1>
          <p className="mt-2 text-blue-100">国内首款专为一人有限责任公司打造</p>
        </div>
        <div className="space-y-6">
          <h2 className="text-3xl font-semibold leading-relaxed">
            3 分钟搞定合规
            <br />
            终身隔离无限连带责任
          </h2>
          <div className="space-y-3 text-blue-100">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-200" />
              自动生成合规文书，构建完整证据链
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-200" />
              工商税务全流程自动化，每年节省 100+ 小时
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-200" />
              资深公司法律师团队背书，实时同步最新法规
            </div>
          </div>
        </div>
        <p className="text-sm text-blue-200">© 2026 OPC 一站式合规管家 版权所有</p>
      </div>
      <div className="flex flex-1 items-center justify-center bg-white p-8">
        {children}
      </div>
    </div>
  )
}
