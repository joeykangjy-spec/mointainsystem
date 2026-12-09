import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudSun,
  Compass,
  FileEdit,
  Filter,
  Layers,
  Leaf,
  MapPin,
  Search,
  Shield,
  Tent,
  Trees,
} from 'lucide-react'
import type {
  ApplicationDraft,
  MountainCategory,
  PermitFilterCategory,
  RouteInfo,
} from '../types'
import { formatShortDate } from '../utils/validation'
import { GradeBadge } from './GradeBadge'
import { ElevationProfile } from './ElevationProfile'

interface RouteExploreViewProps {
  categories: MountainCategory[]
  routes: RouteInfo[]
  drafts: ApplicationDraft[]
  onSelectRoute: (routeId: string) => void
  onResumeDraft: (draftId: string) => void
}

function matchesPermitFilter(route: RouteInfo, filter: PermitFilterCategory): boolean {
  if (filter === 'all') return true
  if (filter === 'no-permit') return Boolean(route.noPermitRequired)
  if (filter === 'reserve') return Boolean(route.natureReserveOnly)
  if (filter === 'police-only') return route.policeOnly
  if (filter === 'park-only') return Boolean(route.parkOnly)
  if (filter === 'multi-agency') {
    return (
      !route.noPermitRequired &&
      !route.policeOnly &&
      !route.parkOnly &&
      !route.natureReserveOnly
    )
  }
  return true
}

export function RouteExploreView({
  categories,
  routes,
  drafts,
  onSelectRoute,
  onResumeDraft,
}: RouteExploreViewProps) {
  const [query, setQuery] = useState('')
  const [permitFilter, setPermitFilter] = useState<PermitFilterCategory>('all')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all')
  const [expandedIds, setExpandedIds] = useState<string[]>([
    'cat-yushan',
    'cat-qilai',
    'cat-xueshan',
  ])

  const trimmedQuery = query.trim().toLowerCase()
  const isFiltering = Boolean(trimmedQuery) || permitFilter !== 'all' || selectedCategoryId !== 'all'

  const groupedSections = useMemo(() => {
    return categories
      .filter((cat) => selectedCategoryId === 'all' || cat.id === selectedCategoryId)
      .map((cat) => {
        const catRoutes = routes.filter((r) => {
          if (r.categoryId !== cat.id) return false
          if (!matchesPermitFilter(r, permitFilter)) return false
          if (!trimmedQuery) return true
          return (
            r.name.toLowerCase().includes(trimmedQuery) ||
            r.subtitle.toLowerCase().includes(trimmedQuery) ||
            r.region.toLowerCase().includes(trimmedQuery) ||
            r.gradeLabel.toLowerCase().includes(trimmedQuery) ||
            r.peaks.some((p) => p.toLowerCase().includes(trimmedQuery)) ||
            cat.name.toLowerCase().includes(trimmedQuery)
          )
        })
        return { category: cat, routes: catRoutes }
      })
      .filter((section) => section.routes.length > 0)
  }, [categories, routes, selectedCategoryId, permitFilter, trimmedQuery])

  const totalMatchedRoutes = groupedSections.reduce((sum, s) => sum + s.routes.length, 0)
  const totalBaiyueIndexed = useMemo(
    () =>
      categories
        .filter((c) => c.isBaiyueGroup)
        .reduce((sum, c) => sum + c.peaks.length, 0),
    [categories]
  )

  const toggleSection = (catId: string) => {
    setExpandedIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    )
  }

  const allExpanded =
    groupedSections.length > 0 &&
    groupedSections.every((s) => expandedIds.includes(s.category.id))

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedIds([])
    } else {
      setExpandedIds(categories.map((c) => c.id))
    }
  }

  const latestDraft = drafts[0]
  const latestDraftRoute = latestDraft
    ? routes.find((r) => r.id === latestDraft.routeId)
    : undefined

  return (
    <div className="space-y-6">
      {/* Page Header — clean, direct, zero eyebrow */}
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-[#141a17] sm:text-3xl">
          全台山域總覽與整合申請
        </h1>
        <p className="max-w-[70ch] text-base text-[#3c4a42]">
          已依台灣山系與群峰大項統整 <strong className="tabular-nums text-[#141a17]">{totalBaiyueIndexed} 座百岳</strong> 及熱門保留區／管制中級山（共{' '}
          <strong className="tabular-nums text-[#141a17]">{categories.length} 大山系・{routes.length} 條申請路線</strong>）。直接搜山名或選山系，系統自動判斷應辦證件。
        </p>
      </header>

      {/* Resume Draft Strip */}
      {latestDraft && latestDraftRoute && (
        <div className="flex flex-col gap-3 rounded-lg border border-[#b7d4ec] bg-[#edf5fc] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <FileEdit className="mt-0.5 h-5 w-5 shrink-0 text-[#1b5482]" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-semibold text-[#141a17]">
                未完成草稿：{latestDraftRoute.name}（{formatShortDate(latestDraft.startDate)} 出發・步驟 {latestDraft.currentStep}/5）
              </p>
              <p className="text-[#3c4a42]">
                已自動保存於本機（{latestDraft.updatedAt}），上次進度完整保留。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onResumeDraft(latestDraft.id)}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded bg-[#1b5482] px-4 text-sm font-semibold text-white hover:bg-[#154267]"
          >
            <span>繼續填寫</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Search + Permit Type Filter + Massif Quick-Select */}
      <section
        aria-label="搜尋山岳與篩選山系"
        className="space-y-4 rounded-lg border border-[#d4ddd6] bg-white p-4 sm:p-5"
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#56665d]"
            aria-hidden="true"
          />
          <label htmlFor="route-search-input" className="sr-only">
            搜尋任一百岳山名、山系、山屋或縣市
          </label>
          <input
            id="route-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="輸入任一座山名、群峰或山屋（例如：奇萊北峰、玉山、品田山、眠月線、合歡西峰）"
            className="min-h-[48px] w-full rounded border border-[#93a499] bg-[#f6f7f4] pl-11 pr-4 text-base text-[#141a17] placeholder:text-[#56665d] focus:bg-white"
          />
        </div>

        {/* Filter Row 1: Major Mountain Categories (山系大項分類) */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#56665d]">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>依山系群峰大項快速切換</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              aria-pressed={selectedCategoryId === 'all'}
              className={`min-h-[38px] rounded border px-3 text-xs font-semibold transition-colors sm:text-sm ${
                selectedCategoryId === 'all'
                  ? 'border-[#164235] bg-[#164235] text-white'
                  : 'border-[#d4ddd6] bg-[#f6f7f4] text-[#3c4a42] hover:border-[#93a499] hover:bg-white'
              }`}
            >
              全部 {categories.length} 大山系
            </button>
            {categories.map((cat) => {
              const active = selectedCategoryId === cat.id
              const shortTitle = cat.name.split('（')[0]
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(active ? 'all' : cat.id)
                    if (!active && !expandedIds.includes(cat.id)) {
                      setExpandedIds((prev) => [...prev, cat.id])
                    }
                  }}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded border px-3 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-[#164235] bg-[#164235] text-white'
                      : 'border-[#d4ddd6] bg-white text-[#3c4a42] hover:border-[#93a499] hover:bg-[#edf6f2]'
                  }`}
                >
                  {shortTitle}
                </button>
              )
            })}
          </div>
        </div>

        {/* Filter Row 2: Permit Regime Filter */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#edf1ee] pt-3">
          <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-[#56665d]">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            依證件類型
          </span>
          {(
            [
              { id: 'all', label: '全部證件類型' },
              { id: 'multi-agency', label: '雙證／山屋抽籤' },
              { id: 'park-only', label: '僅需入園證' },
              { id: 'police-only', label: '僅需入山證' },
              { id: 'reserve', label: '自然保留區' },
              { id: 'no-permit', label: '免申請證件' },
            ] as const
          ).map((item) => {
            const active = permitFilter === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPermitFilter(item.id)}
                aria-pressed={active}
                className={`min-h-[36px] rounded border px-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#164235] bg-[#edf6f2] text-[#164235]'
                    : 'border-[#d4ddd6] bg-[#f6f7f4] text-[#3c4a42] hover:bg-white'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </section>

      {/* Grouped Mountain Massif Ledger */}
      <section aria-label="分山系路線總覽" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="tabular-nums text-lg font-bold text-[#141a17]">
            符合條件：{groupedSections.length} 大山系・共 {totalMatchedRoutes} 條申請路線
          </h2>
          {!isFiltering && (
            <button
              type="button"
              onClick={handleToggleAll}
              className="min-h-[38px] rounded border border-[#d4ddd6] bg-white px-3 text-xs font-semibold text-[#164235] hover:bg-[#edf6f2]"
            >
              {allExpanded ? '全部收合山系' : `展開全部 ${categories.length} 大山系`}
            </button>
          )}
        </div>

        {groupedSections.length === 0 ? (
          <div className="rounded-lg border border-[#d4ddd6] bg-white px-6 py-12 text-center">
            <Compass className="mx-auto h-8 w-8 text-[#56665d]" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-[#141a17]">
              找不到符合條件的山岳或路線
            </p>
            <p className="mt-1 text-sm text-[#3c4a42]">
              請嘗試清除篩選條件，或直接輸入山名關鍵字（如：奇萊北峰、玉山、大霸、眠月線）。
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setPermitFilter('all')
                setSelectedCategoryId('all')
              }}
              className="mt-4 min-h-[44px] rounded border border-[#164235] bg-[#edf6f2] px-4 text-sm font-semibold text-[#164235] hover:bg-[#d8ebe3]"
            >
              重設全部篩選
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedSections.map(({ category, routes: catRoutes }) => {
              const isOpen = isFiltering || expandedIds.includes(category.id)
              return (
                <section
                  key={category.id}
                  aria-labelledby={`cat-heading-${category.id}`}
                  className="overflow-hidden rounded-lg border border-[#d4ddd6] bg-white"
                >
                  {/* Massif Category Header Band */}
                  <button
                    type="button"
                    onClick={() => toggleSection(category.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 bg-[#f6f7f4] px-5 py-4 text-left transition-colors hover:bg-[#edf1ee]"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          id={`cat-heading-${category.id}`}
                          className="text-lg font-bold text-[#141a17]"
                        >
                          {category.name}
                        </h3>
                        <span className="tabular-nums rounded bg-[#164235] px-2 py-0.5 text-xs font-semibold text-white">
                          {category.isBaiyueGroup
                            ? `${category.peaks.length} 座百岳`
                            : `${category.peaks.length} 處熱門路線`}
                        </span>
                        <span className="tabular-nums rounded border border-[#d4ddd6] bg-white px-2 py-0.5 text-xs font-semibold text-[#3c4a42]">
                          {catRoutes.length} 條申請線
                        </span>
                      </div>

                      <p className="text-xs text-[#3c4a42]">
                        <span className="font-semibold text-[#141a17]">{category.region}</span>
                        {' ・ '}
                        {category.jurisdiction}
                      </p>

                      {/* Included Peaks Index Chips */}
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {category.peaks.map((peak) => {
                          const isHit =
                            Boolean(trimmedQuery) && peak.toLowerCase().includes(trimmedQuery)
                          return (
                            <span
                              key={peak}
                              className={`rounded px-2 py-0.5 text-xs font-medium ${
                                isHit
                                  ? 'bg-[#164235] font-bold text-white'
                                  : 'bg-[#e4ebe6] text-[#3c4a42]'
                              }`}
                            >
                              {peak}
                            </span>
                          )
                        })}
                      </div>
                    </div>

                    <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#d4ddd6] bg-white text-[#141a17]">
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-5 w-5" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {/* Sub-Routes Ledger Rows (flat hairline dividers, zero nested cards) */}
                  {isOpen && (
                    <div className="divide-y divide-[#d4ddd6] border-t border-[#d4ddd6]">
                      {catRoutes.map((route) => (
                        <article
                          key={route.id}
                          className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#fafbf9] lg:flex-row lg:items-center lg:justify-between"
                        >
                          <div className="min-w-0 flex-1 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-lg font-bold text-[#141a17]">{route.name}</h4>
                              <GradeBadge grade={route.grade} label={route.gradeLabel} />
                              {route.noPermitRequired && (
                                <span className="inline-flex items-center gap-1 rounded border border-[#b3dec7] bg-[#eaf7f0] px-2 py-0.5 text-xs font-semibold text-[#145337]">
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  完全免申請證件
                                </span>
                              )}
                              {route.policeOnly && (
                                <span className="inline-flex items-center gap-1 rounded border border-[#b3dec7] bg-[#eaf7f0] px-2 py-0.5 text-xs font-semibold text-[#145337]">
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  僅入山證・免抽籤
                                </span>
                              )}
                              {route.parkOnly && (
                                <span className="inline-flex items-center gap-1 rounded border border-[#b7d4ec] bg-[#edf5fc] px-2 py-0.5 text-xs font-semibold text-[#164a73]">
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  僅入園證・免入山證
                                </span>
                              )}
                            </div>

                            <p className="text-sm text-[#3c4a42]">{route.subtitle}</p>

                            {/* Telemetry Strip */}
                            <div className="tabular-nums flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#3c4a42] sm:text-sm">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-[#56665d]" aria-hidden="true" />
                                {route.region}
                              </span>
                              <span>最高 {route.peakElevationM.toLocaleString()} m</span>
                              <span>往返 {route.distanceKm} km</span>
                              <span>爬升 {route.elevationGainM.toLocaleString()} m</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-[#56665d]" aria-hidden="true" />
                                {route.defaultDays === 1
                                  ? '當日往返'
                                  : `${route.defaultDays} 天 ${route.defaultNights} 夜`}
                              </span>
                            </div>

                            {/* Auto-Resolved Permit Pills */}
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              <span className="text-xs font-semibold text-[#56665d]">
                                {route.noPermitRequired ? '證件狀態：' : '系統自動代辦：'}
                              </span>
                              {route.noPermitRequired ? (
                                <span className="inline-flex items-center gap-1 rounded bg-[#eaf7f0] px-2.5 py-1 text-xs font-semibold text-[#145337]">
                                  免入園／免入山（支援免費留守人與下山報平安）
                                </span>
                              ) : (
                                route.permits.map((p) => (
                                  <span
                                    key={p.id}
                                    className="inline-flex items-center gap-1.5 rounded bg-[#edf1ee] px-2.5 py-1 text-xs font-semibold text-[#141a17]"
                                  >
                                    {p.type === 'national-park' && (
                                      <Trees className="h-3.5 w-3.5 text-[#164235]" aria-hidden="true" />
                                    )}
                                    {p.type === 'forestry-hut' && (
                                      <Tent className="h-3.5 w-3.5 text-[#1b5482]" aria-hidden="true" />
                                    )}
                                    {p.type === 'police-entry' && (
                                      <Shield className="h-3.5 w-3.5 text-[#3c4a42]" aria-hidden="true" />
                                    )}
                                    {p.type === 'nature-reserve' && (
                                      <Leaf className="h-3.5 w-3.5 text-[#166544]" aria-hidden="true" />
                                    )}
                                    <span>{p.title.split('（')[0]}</span>
                                  </span>
                                ))
                              )}
                            </div>

                            {/* Weather Inline */}
                            <div className="flex items-start gap-1.5 text-xs text-[#3c4a42]">
                              {route.weatherStatus === 'caution' ? (
                                <AlertTriangle
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b44b0c]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <CloudSun
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166544]"
                                  aria-hidden="true"
                                />
                              )}
                              <span>{route.weatherSummary}</span>
                            </div>
                          </div>

                          {/* Right Side: Compact Elevation Contour + CTA */}
                          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:w-60 lg:flex-col lg:items-stretch">
                            <div className="rounded border border-[#e4ebe6] bg-[#f6f7f4] px-2.5 py-1 sm:flex-1 lg:flex-none">
                              <ElevationProfile points={route.elevationProfile} compact />
                            </div>
                            <button
                              type="button"
                              onClick={() => onSelectRoute(route.id)}
                              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded bg-[#164235] px-4 text-sm font-semibold text-white hover:bg-[#1e5645] sm:shrink-0"
                            >
                              <span>
                                {route.noPermitRequired ? '建立行前安全計畫' : '查看名額與申請'}
                              </span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
