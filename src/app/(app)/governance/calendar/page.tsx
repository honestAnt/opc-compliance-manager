export default function GovernanceCalendarPage() {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const events: Record<number, { title: string; level: string }[]> = {
    15: [{ title: "工商年报截止", level: "high" }],
    20: [{ title: "企业所得税申报", level: "medium" }],
  }

  const weekDays = ["日", "一", "二", "三", "四", "五", "六"]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">公司治理日历</h1>
        <div className="flex gap-2">
          <button className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm">日</button>
          <button className="rounded-lg bg-[#165DFF] px-3 py-1.5 text-sm text-white">月</button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 text-center text-lg font-medium text-gray-900">
          {year}年{month + 1}月
        </h3>
        <div className="grid grid-cols-7 gap-px">
          {weekDays.map((d) => (
            <div key={d} className="p-2 text-center text-xs font-medium text-gray-500">
              {d}
            </div>
          ))}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[80px] p-2" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dayEvents = events[day] || []
            const isToday = day === today.getDate()
            return (
              <div
                key={day}
                className={`min-h-[80px] border border-gray-100 p-2 ${
                  isToday ? "bg-blue-50" : ""
                }`}
              >
                <span
                  className={`text-sm ${
                    isToday
                      ? "flex h-6 w-6 items-center justify-center rounded-full bg-[#165DFF] text-white"
                      : "text-gray-700"
                  }`}
                >
                  {day}
                </span>
                {dayEvents.map((ev, j) => (
                  <div
                    key={j}
                    className={`mt-1 rounded px-1 py-0.5 text-[10px] ${
                      ev.level === "high"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {ev.title}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
