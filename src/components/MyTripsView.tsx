import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileEdit,
  QrCode,
  Trash2,
  Users,
} from 'lucide-react'
import type { ApplicationDraft, RouteInfo, SubmittedTrip } from '../types'
import { formatShortDate } from '../utils/validation'

interface MyTripsViewProps {
  trips: SubmittedTrip[]
  drafts: ApplicationDraft[]
  routes: RouteInfo[]
  onOpenTrip: (tripId: string) => void
  onOpenOfflinePass: (tripId: string) => void
  onResumeDraft: (draftId: string) => void
  onDeleteDraft: (draftId: string) => void
  onGoExplore: () => void
}

type TripsTab = 'active' | 'drafts' | 'history'

export function MyTripsView({
  trips,
  drafts,
  routes,
  onOpenTrip,
  onOpenOfflinePass,
  onResumeDraft,
  onDeleteDraft,
  onGoExplore,
}: MyTripsViewProps) {
  const [tab, setTab] = useState<TripsTab>('active')

  const activeTrips = trips.filter((t) => t.lifecycle !== 'completed')
  const historyTrips = trips.filter((t) => t.lifecycle === 'completed')

  const statusBadge = (lifecycle: SubmittedTrip['lifecycle']) => {
    switch (lifecycle) {
      case 'reviewing':
        return { text: '審核抽籤中', cls: 'bg-[#edf5fc] text-[#164a73] border-[#b7d4ec]' }
      case 'approved-locked':
        return { text: '已核准・待開放下載', cls: 'bg-[#edf5fc] text-[#164a73] border-[#b7d4ec]' }
      case 'approved-ready':
        return { text: '已核准・可出示憑證', cls: 'bg-[#eaf7f0] text-[#145337] border-[#b3dec7]' }
      case 'active':
        return { text: '行程中・待報平安', cls: 'bg-[#eaf7f0] text-[#145337] border-[#166544]' }
      case 'overdue':
        return { text: '逾時未回報警示', cls: 'bg-[#fef3eb] text-[#9a3c09] border-[#b44b0c]' }
      case 'completed':
        return { text: '已平安下山結案', cls: 'bg-[#edf1ee] text-[#3c4a42] border-[#d4ddd6]' }
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#141a17] sm:text-3xl">
          我的行程與電子憑證
        </h1>
        <p className="text-sm text-[#3c4a42]">
          集中管理跨機關核准進度、離線電子入山憑證、未送出草稿與平安下山回報。
        </p>
      </header>

      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2 border-b border-[#d4ddd6] pb-3" role="tablist">
        {(
          [
            { id: 'active', label: `進行中與即將出發 (${activeTrips.length})` },
            { id: 'drafts', label: `自動保存草稿 (${drafts.length})` },
            { id: 'history', label: `歷史行程 (${historyTrips.length})` },
          ] as const
        ).map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] rounded border px-4 text-sm font-semibold transition-colors ${
                active
                  ? 'border-[#164235] bg-[#164235] text-white'
                  : 'border-[#d4ddd6] bg-white text-[#3c4a42] hover:bg-[#edf1ee]'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {/* Tab 1: Active Trips */}
      {tab === 'active' && (
        <section className="space-y-4">
          {activeTrips.length === 0 ? (
            <div className="rounded-lg border border-[#d4ddd6] bg-white px-6 py-12 text-center">
              <Compass className="mx-auto h-8 w-8 text-[#56665d]" aria-hidden="true" />
              <p className="mt-3 text-base font-bold text-[#141a17]">尚無進行中的登山行程</p>
              <p className="mt-1 text-sm text-[#3c4a42]">
                前往探索路線，選好日期即可一次代送入園、山屋與警政署入山申請。
              </p>
              <button
                type="button"
                onClick={onGoExplore}
                className="mt-4 min-h-[46px] rounded bg-[#164235] px-5 text-sm font-semibold text-white hover:bg-[#1e5645]"
              >
                探索路線開始申請
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#d4ddd6] overflow-hidden rounded-lg border border-[#d4ddd6] bg-white">
              {activeTrips.map((trip) => {
                const badge = statusBadge(trip.lifecycle)
                const canShowOffline =
                  trip.lifecycle === 'approved-ready' ||
                  trip.lifecycle === 'active' ||
                  trip.lifecycle === 'overdue'
                return (
                  <article
                    key={trip.id}
                    className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}
                        >
                          {trip.lifecycle === 'overdue' ? (
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : trip.lifecycle === 'reviewing' || trip.lifecycle === 'approved-locked' ? (
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{badge.text}</span>
                        </span>
                        <span className="tabular-nums text-xs font-semibold text-[#56665d]">
                          主案號 {trip.masterCode}
                        </span>
                      </div>

                      <h2 className="text-xl font-bold text-[#141a17]">{trip.routeName}</h2>

                      <div className="tabular-nums flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#3c4a42]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[#56665d]" aria-hidden="true" />
                          {formatShortDate(trip.startDate)}
                          {trip.days > 1 ? ` — ${formatShortDate(trip.endDate)}` : '（單日往返）'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-4 w-4 text-[#56665d]" aria-hidden="true" />
                          {trip.members.length} 人・留守人：{trip.watcher.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {canShowOffline && (
                        <button
                          type="button"
                          onClick={() => onOpenOfflinePass(trip.id)}
                          className="inline-flex min-h-[46px] items-center gap-1.5 rounded border border-[#164235] bg-[#edf6f2] px-4 text-sm font-semibold text-[#164235] hover:bg-[#d8ebe3]"
                        >
                          <QrCode className="h-4 w-4" aria-hidden="true" />
                          <span>離線憑證</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenTrip(trip.id)}
                        className="inline-flex min-h-[46px] items-center gap-1.5 rounded bg-[#164235] px-5 text-sm font-semibold text-white hover:bg-[#1e5645]"
                      >
                        <span>開啟行程通行卡</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Autosaved Drafts */}
      {tab === 'drafts' && (
        <section className="space-y-4">
          {drafts.length === 0 ? (
            <div className="rounded-lg border border-[#d4ddd6] bg-white px-6 py-12 text-center">
              <FileEdit className="mx-auto h-8 w-8 text-[#56665d]" aria-hidden="true" />
              <p className="mt-3 text-base font-bold text-[#141a17]">目前沒有未完成的草稿</p>
              <p className="mt-1 text-sm text-[#3c4a42]">
                填寫申請表單時，系統會每秒自動保存於本機，不怕逾時或誤關視窗。
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#d4ddd6] overflow-hidden rounded-lg border border-[#d4ddd6] bg-white">
              {drafts.map((draft) => {
                const route = routes.find((r) => r.id === draft.routeId)
                const pendingCount = draft.members.filter(
                  (m) => m.status === 'pending-invite'
                ).length
                return (
                  <article
                    key={draft.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-[#b7d4ec] bg-[#edf5fc] px-2 py-0.5 text-xs font-bold text-[#164a73]">
                          進度：步驟 {draft.currentStep} / 5
                        </span>
                        <span className="text-xs text-[#56665d]">上次儲存：{draft.updatedAt}</span>
                      </div>
                      <h2 className="text-lg font-bold text-[#141a17]">
                        {route?.name || '登山申請草稿'}
                      </h2>
                      <p className="tabular-nums text-sm text-[#3c4a42]">
                        {formatShortDate(draft.startDate)} 出發・預計 {draft.partySize} 人
                        {pendingCount > 0 ? `（尚有 ${pendingCount} 位隊員待自助填報）` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.id)}
                        className="flex h-11 w-11 items-center justify-center rounded border border-[#d4ddd6] text-[#56665d] hover:bg-[#fef2f2] hover:text-[#b42318]"
                        aria-label="刪除此草稿"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onResumeDraft(draft.id)}
                        className="inline-flex min-h-[46px] items-center gap-1.5 rounded bg-[#164235] px-5 text-sm font-semibold text-white hover:bg-[#1e5645]"
                      >
                        <span>繼續填寫</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: History */}
      {tab === 'history' && (
        <section className="space-y-4">
          {historyTrips.length === 0 ? (
            <div className="rounded-lg border border-[#d4ddd6] bg-white px-6 py-12 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#56665d]" aria-hidden="true" />
              <p className="mt-3 text-base font-bold text-[#141a17]">尚無已結案的歷史行程</p>
              <p className="mt-1 text-sm text-[#3c4a42]">
                完成「平安下山回報」後，行程將自動歸檔至此供日後參考。
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#d4ddd6] overflow-hidden rounded-lg border border-[#d4ddd6] bg-white">
              {historyTrips.map((trip) => (
                <article
                  key={trip.id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <span className="tabular-nums text-xs font-semibold text-[#56665d]">
                      {trip.masterCode}・已平安下山（{trip.safeReturnAt}）
                    </span>
                    <h2 className="mt-1 text-lg font-bold text-[#141a17]">{trip.routeName}</h2>
                    <p className="tabular-nums text-sm text-[#3c4a42]">
                      {formatShortDate(trip.startDate)}・{trip.members.length} 人
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTrip(trip.id)}
                    className="min-h-[44px] rounded border border-[#93a499] bg-white px-4 text-sm font-semibold text-[#141a17] hover:bg-[#edf1ee]"
                  >
                    檢視結案紀錄
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
