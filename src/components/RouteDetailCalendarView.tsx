import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  BellRing,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Info,
  Leaf,
  Shield,
  Tent,
  Trees,
  Users,
  XCircle,
} from 'lucide-react'
import type { CalendarDayCell, RouteInfo } from '../types'
import { generateCalendarForRoute } from '../data/taiwanRoutes'
import { addDays, formatShortDate } from '../utils/validation'
import { ElevationProfile } from './ElevationProfile'
import { GradeBadge } from './GradeBadge'

interface RouteDetailCalendarViewProps {
  route: RouteInfo
  waitlistDates: string[]
  onToggleWaitlist: (dateKey: string) => void
  onBack: () => void
  onStartApplication: (routeId: string, startDate: string, endDate: string) => void
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

export function RouteDetailCalendarView({
  route,
  waitlistDates,
  onToggleWaitlist,
  onBack,
  onStartApplication,
}: RouteDetailCalendarViewProps) {
  const [month, setMonth] = useState<10 | 11>(10)
  const year = 2026

  const cells = useMemo(() => generateCalendarForRoute(route.id, year, month), [route.id, year, month])

  const defaultSelectable = useMemo(
    () =>
      cells.find(
        (c) => c.status === 'available' || c.status === 'low' || c.status === 'lottery'
      ) || null,
    [cells]
  )

  const [selectedCell, setSelectedCell] = useState<CalendarDayCell | null>(defaultSelectable)

  const activeCell = useMemo(() => {
    if (selectedCell && cells.some((c) => c.dateStr === selectedCell.dateStr)) {
      return selectedCell
    }
    return defaultSelectable
  }, [selectedCell, cells, defaultSelectable])

  const leadingEmpty = cells[0]?.weekday ?? 0
  const endDate = activeCell ? addDays(activeCell.dateStr, route.defaultDays - 1) : ''

  const canApplySelected =
    activeCell &&
    (activeCell.status === 'available' ||
      activeCell.status === 'low' ||
      activeCell.status === 'lottery' ||
      activeCell.status === 'holiday-cutoff')

  const waitlistKey = activeCell ? `${route.id}:${activeCell.dateStr}` : ''
  const isWaitlistSubscribed = waitlistKey ? waitlistDates.includes(waitlistKey) : false

  const nextAvailableCell = useMemo(
    () => cells.find((c) => c.status === 'available' || c.status === 'lottery'),
    [cells]
  )

  return (
    <div className="space-y-6 pb-28 lg:pb-10">
      {/* Top Back Navigation */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded px-2 -ml-2 text-sm font-semibold text-[#164235] hover:bg-[#edf1ee]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>返回路線列表</span>
        </button>
      </div>

      {/* Main Split Grid on Desktop */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Route Summary + Auto-Permit Resolver */}
        <div className="space-y-5 lg:col-span-5">
          <section className="space-y-3 rounded-lg border border-[#d4ddd6] bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              <GradeBadge grade={route.grade} label={route.gradeLabel} />
              <span className="tabular-nums text-xs font-medium text-[#56665d]">
                單隊上限 {route.maxPartySize} 人
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#141a17]">{route.name}</h1>
            <p className="text-sm text-[#3c4a42]">{route.subtitle}</p>
            <div className="flex flex-wrap gap-1.5">
              {route.peaks.map((peak) => (
                <span
                  key={peak}
                  className="rounded bg-[#edf1ee] px-2 py-0.5 text-xs font-semibold text-[#3c4a42]"
                >
                  {peak}
                </span>
              ))}
            </div>

            {/* Real-time Weather & Condition Strip */}
            <div
              className={`flex items-start gap-2.5 rounded border p-3 text-sm ${
                route.weatherStatus === 'caution'
                  ? 'border-[#f3c7a7] bg-[#fef3eb] text-[#9a3c09]'
                  : 'border-[#b3dec7] bg-[#eaf7f0] text-[#145337]'
              }`}
            >
              {route.weatherStatus === 'caution' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <CloudSun className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <div className="space-y-1">
                <p className="font-semibold">{route.weatherSummary}</p>
                {route.trailNotice && <p className="text-xs leading-relaxed">{route.trailNotice}</p>}
              </div>
            </div>

            {/* Elevation Profile */}
            <div className="pt-2">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#3c4a42]">
                <span>路線海拔剖面</span>
                <span className="tabular-nums text-[#56665d]">
                  最高 {route.peakElevationM.toLocaleString()}m・爬升 {route.elevationGainM.toLocaleString()}m・{route.distanceKm} km
                </span>
              </div>
              <div className="rounded border border-[#e4ebe6] bg-[#f6f7f4] p-2.5">
                <ElevationProfile points={route.elevationProfile} />
              </div>
            </div>
          </section>

          {/* Signature Move #1: Route-First Auto-Permit Resolver */}
          <section className="rounded-lg border border-[#d4ddd6] bg-white">
            <div className="border-b border-[#d4ddd6] bg-[#edf6f2] px-5 py-3.5">
              <h2 className="text-base font-bold text-[#141a17]">
                {route.noPermitRequired
                  ? '本路線完全免辦入園／入山證件'
                  : `本路線自動解析證件（共 ${route.permits.length} 項，一次送件）`}
              </h2>
              <p className="mt-0.5 text-xs text-[#3c4a42]">
                {route.noPermitRequired
                  ? '本山域非國家公園生態保護區亦非山地管制區，免辦證即可合法攀登；仍建議建立免費留守人與下山報平安計畫。'
                  : '您只需填寫一次資料，系統將依台灣現行法規自動派發對應管轄機關。'}
              </p>
            </div>

            {route.permits.length > 0 && (
              <ul className="divide-y divide-[#d4ddd6] px-5">
                {route.permits.map((permit) => (
                  <li key={permit.id} className="flex items-start gap-3 py-3.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#edf1ee] text-[#164235]">
                      {permit.type === 'national-park' && <Trees className="h-4 w-4" aria-hidden="true" />}
                      {permit.type === 'forestry-hut' && <Tent className="h-4 w-4" aria-hidden="true" />}
                      {permit.type === 'police-entry' && <Shield className="h-4 w-4" aria-hidden="true" />}
                      {permit.type === 'nature-reserve' && <Leaf className="h-4 w-4" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-[#141a17]">{permit.title}</p>
                        {permit.autoLinked && (
                          <span className="rounded bg-[#edf6f2] px-1.5 py-0.5 text-xs font-semibold text-[#164235]">
                            核准自動連動
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#56665d]">{permit.agency}</p>
                      <p className="text-xs text-[#3c4a42]">{permit.windowSummary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {route.notRequiredNotes.length > 0 && (
              <div className="border-t border-[#d4ddd6] bg-[#f6f7f4] px-5 py-3">
                <ul className="space-y-1">
                  {route.notRequiredNotes.map((note) => (
                    <li
                      key={note}
                      className="flex items-center gap-2 text-xs font-medium text-[#145337]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {route.specialRegulationNote && (
              <div className="border-t border-[#d4ddd6] px-5 py-3 text-xs text-[#3c4a42]">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1b5482]" aria-hidden="true" />
                  <span>{route.specialRegulationNote}</span>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Interactive Status Heatmap Calendar */}
        <section className="rounded-lg border border-[#d4ddd6] bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4ddd6] px-5 py-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-[#164235]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#141a17]">
                選擇入山日期（{year} 年 {month} 月）
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={month === 10}
                onClick={() => setMonth(10)}
                className="flex h-11 w-11 items-center justify-center rounded border border-[#d4ddd6] bg-white text-[#141a17] hover:bg-[#edf1ee] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="上一個月（10月）"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="tabular-nums min-w-[5.5rem] text-center text-sm font-bold text-[#141a17]">
                {year}/{String(month).padStart(2, '0')}
              </span>
              <button
                type="button"
                disabled={month === 11}
                onClick={() => setMonth(11)}
                className="flex h-11 w-11 items-center justify-center rounded border border-[#d4ddd6] bg-white text-[#141a17] hover:bg-[#edf1ee] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="下一個月（11月）"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Triple-Encoded Status Legend */}
          <div className="flex flex-wrap gap-x-4 gap-y-2 border-b border-[#d4ddd6] bg-[#f6f7f4] px-5 py-2.5 text-xs text-[#3c4a42]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#166544]" aria-hidden="true" />
              可申請
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#1b5482]" aria-hidden="true" />
              抽籤中
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rotate-45 bg-[#b44b0c]" aria-hidden="true" />
              名額緊張／連假截單
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-[#b42318] bg-[#fef2f2]" aria-hidden="true" />
              已額滿（可候補）
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#cbd5cf]" aria-hidden="true" />
              未滿 3 日不可線上辦
            </span>
          </div>

          {/* Calendar Grid */}
          <div className="p-4 sm:p-5">
            <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-[#56665d]">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1">
                  週{w}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: leadingEmpty }).map((_, i) => (
                <div key={`empty-${i}`} aria-hidden="true" />
              ))}
              {cells.map((cell) => {
                const isSelected = activeCell?.dateStr === cell.dateStr
                const styleMap = {
                  available: 'border-[#b3dec7] bg-[#eaf7f0] text-[#145337] hover:border-[#166544]',
                  lottery: 'border-[#b7d4ec] bg-[#edf5fc] text-[#164a73] hover:border-[#1b5482]',
                  low: 'border-[#f3c7a7] bg-[#fef3eb] text-[#9a3c09] hover:border-[#b44b0c]',
                  'holiday-cutoff':
                    'border-[#e08b4f] bg-[#fef3eb] text-[#9a3c09] hover:border-[#b44b0c]',
                  full: 'border-[#f4b8b8] bg-[#fef2f2] text-[#991b1b] hover:border-[#b42318]',
                  closed: 'border-[#e4ebe6] bg-[#f2f4f2] text-[#7b8a81]',
                }[cell.status]

                const shortTag = {
                  available: route.noPermitRequired
                    ? '免證'
                    : route.policeOnly
                      ? '可辦'
                      : `${cell.remainingSpots}名`,
                  lottery: '抽籤',
                  low: `剩${cell.remainingSpots}`,
                  'holiday-cutoff': '連假',
                  full: '額滿',
                  closed: '截止',
                }[cell.status]

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedCell(cell)}
                    aria-pressed={isSelected}
                    aria-label={`${month}月${cell.dayNum}日 ${shortTag}`}
                    className={`tabular-nums flex min-h-[54px] flex-col items-center justify-center rounded border px-1 py-1.5 transition-all sm:min-h-[62px] ${
                      isSelected
                        ? 'border-[#164235] bg-[#164235] text-white ring-2 ring-[#164235]/25'
                        : styleMap
                    }`}
                  >
                    <span className="text-sm font-bold leading-none sm:text-base">
                      {cell.dayNum}
                    </span>
                    <span
                      className={`mt-1 text-xs font-semibold leading-none ${
                        isSelected ? 'text-[#d8ebe3]' : ''
                      }`}
                    >
                      {shortTag}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Selected Date Context & Exception Feedback Panel */}
            {activeCell && (
              <div className="mt-5 space-y-3 border-t border-[#d4ddd6] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#56665d]">已選入山日期</p>
                    <p className="tabular-nums text-lg font-bold text-[#141a17]">
                      {formatShortDate(activeCell.dateStr)}
                      {route.defaultDays > 1 && ` — ${formatShortDate(endDate)}`}
                      <span className="ml-2 text-sm font-medium text-[#3c4a42]">
                        （{route.defaultDays === 1 ? '當日往返' : `${route.defaultDays} 天 ${route.defaultNights} 夜`}）
                      </span>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#edf1ee] px-2.5 py-1 text-xs font-semibold text-[#141a17]">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    可報 1–{route.maxPartySize} 人
                  </span>
                </div>

                {/* Holiday Early Cutoff Exception */}
                {activeCell.status === 'holiday-cutoff' && (
                  <div className="flex items-start gap-2.5 rounded border border-[#e08b4f] bg-[#fef3eb] p-3.5 text-sm text-[#9a3c09]">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="font-bold">
                        {activeCell.holidayName} 警政署入山審查提前截單警示
                      </p>
                      <p>{activeCell.cutoffNote}</p>
                      <p className="text-xs">
                        您現在仍可送件（系統會優先標記連假批次），但逾 10/09 12:00 後警政署將停止受理線上申請。
                      </p>
                    </div>
                  </div>
                )}

                {/* Full / Waitlist Exception */}
                {activeCell.status === 'full' && (
                  <div className="flex flex-col gap-3 rounded border border-[#f4b8b8] bg-[#fef2f2] p-3.5 text-sm text-[#991b1b] sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5">
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="font-bold">
                          當日山屋床位已額滿（目前候補 {activeCell.waitlistTeams} 隊）
                        </p>
                        <p className="mt-0.5 text-xs">{activeCell.reason}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWaitlist(waitlistKey)}
                      className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded border px-3.5 text-sm font-semibold ${
                        isWaitlistSubscribed
                          ? 'border-[#166544] bg-[#eaf7f0] text-[#145337]'
                          : 'border-[#991b1b] bg-white text-[#991b1b] hover:bg-[#fee4e2]'
                      }`}
                    >
                      {isWaitlistSubscribed ? (
                        <>
                          <BellRing className="h-4 w-4" aria-hidden="true" />
                          <span>已開啟釋出提醒</span>
                        </>
                      ) : (
                        <>
                          <Bell className="h-4 w-4" aria-hidden="true" />
                          <span>開啟釋出候補通知</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Closed (<3 days) Exception */}
                {activeCell.status === 'closed' && (
                  <div className="flex flex-col gap-3 rounded border border-[#d4ddd6] bg-[#f6f7f4] p-3.5 text-sm text-[#3c4a42] sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5">
                      <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#56665d]" aria-hidden="true" />
                      <div>
                        <p className="font-bold text-[#141a17]">此日期已超過線上申辦期限</p>
                        <p className="mt-0.5 text-xs">{activeCell.reason}</p>
                      </div>
                    </div>
                    {nextAvailableCell && (
                      <button
                        type="button"
                        onClick={() => setSelectedCell(nextAvailableCell)}
                        className="min-h-[44px] shrink-0 rounded border border-[#164235] bg-white px-3.5 text-sm font-semibold text-[#164235] hover:bg-[#edf6f2]"
                      >
                        改選最近可辦日（{formatShortDate(nextAvailableCell.dateStr)}）
                      </button>
                    )}
                  </div>
                )}

                {/* Lottery explanation */}
                {activeCell.status === 'lottery' && (
                  <div className="flex items-start gap-2.5 rounded border border-[#b7d4ec] bg-[#edf5fc] p-3.5 text-sm text-[#164a73]">
                    <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <p>
                      此時段屬<strong>抽籤登記窗口</strong>（總名額 {activeCell.remainingSpots} 床）。填表時可加選「第二備選日期」提升中籤機會。
                    </p>
                  </div>
                )}

                {/* Desktop inline Primary Action */}
                <div className="hidden pt-2 lg:block">
                  {canApplySelected && activeCell ? (
                    <button
                      type="button"
                      onClick={() => onStartApplication(route.id, activeCell.dateStr, endDate)}
                      className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded bg-[#164235] px-6 text-base font-semibold text-white hover:bg-[#1e5645]"
                    >
                      <span>
                        {route.noPermitRequired
                          ? '免費建立留守人行程與報平安計畫'
                          : `開始填寫申請（一次代送 ${route.permits.length} 項證件）`}
                      </span>
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="min-h-[50px] w-full cursor-not-allowed rounded bg-[#d4ddd6] px-6 text-base font-semibold text-[#56665d]"
                    >
                      請選擇可申請或抽籤開放日期
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Thumb-Zone Summary CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#d4ddd6] bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(20,26,23,0.08)] lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="tabular-nums truncate text-sm font-bold text-[#141a17]">
              {activeCell ? formatShortDate(activeCell.dateStr) : '尚未選日期'}
              {route.defaultDays > 1 && activeCell ? `–${endDate.slice(5).replace('-', '/')}` : ''}
            </p>
            <p className="truncate text-xs text-[#3c4a42]">
              {route.noPermitRequired
                ? '免辦證・免費留守人報平安'
                : `需 ${route.permits.length} 項證件・一次代送`}
            </p>
          </div>
          {canApplySelected && activeCell ? (
            <button
              type="button"
              onClick={() => onStartApplication(route.id, activeCell.dateStr, endDate)}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded bg-[#164235] px-5 text-sm font-semibold text-white hover:bg-[#1e5645]"
            >
              <span>開始申請</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="min-h-[48px] shrink-0 cursor-not-allowed rounded bg-[#d4ddd6] px-4 text-sm font-semibold text-[#56665d]"
            >
              此日不可辦
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
