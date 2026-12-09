import { useEffect, useState } from 'react'
import {
  Compass,
  Mountain,
  TicketCheck,
  UserCircle2,
  Users,
  WifiOff,
  Type,
} from 'lucide-react'
import {
  INITIAL_DRAFTS,
  INITIAL_SAVED_MEMBERS,
  INITIAL_TRIPS,
  INITIAL_WATCHERS,
  MOUNTAIN_CATEGORIES,
  TAIWAN_ROUTES,
} from './data/taiwanRoutes'
import type {
  ApplicationDraft,
  AppView,
  HikerMember,
  MainTab,
  SubmittedTrip,
  TripLifecycleStatus,
  WatcherContact,
} from './types'
import { addDays } from './utils/validation'
import { AuthDrawer } from './components/AuthDrawer'
import { RouteExploreView } from './components/RouteExploreView'
import { RouteDetailCalendarView } from './components/RouteDetailCalendarView'
import { ApplicationWizard } from './components/ApplicationWizard'
import { MemberSelfFillView } from './components/MemberSelfFillView'
import { MountainPassView } from './components/MountainPassView'
import { MyTripsView } from './components/MyTripsView'
import { ContactsVaultView } from './components/ContactsVaultView'

const STORAGE_KEY = 'tw-trail-pass-state-v1'

interface PersistedState {
  savedMembers: HikerMember[]
  savedWatchers: WatcherContact[]
  drafts: ApplicationDraft[]
  trips: SubmittedTrip[]
  waitlistDates: string[]
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      return {
        savedMembers: parsed.savedMembers?.length ? parsed.savedMembers : INITIAL_SAVED_MEMBERS,
        savedWatchers: parsed.savedWatchers?.length ? parsed.savedWatchers : INITIAL_WATCHERS,
        drafts: parsed.drafts ?? INITIAL_DRAFTS,
        trips: parsed.trips?.length ? parsed.trips : INITIAL_TRIPS,
        waitlistDates: parsed.waitlistDates ?? [],
      }
    }
  } catch {
    // Ignore corrupted storage
  }
  return {
    savedMembers: INITIAL_SAVED_MEMBERS,
    savedWatchers: INITIAL_WATCHERS,
    drafts: INITIAL_DRAFTS,
    trips: INITIAL_TRIPS,
    waitlistDates: [],
  }
}

function nowTimeStamp(): string {
  const d = new Date()
  return `今日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function App() {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersisted())
  const [view, setView] = useState<AppView>({ name: 'explore' })
  const [largeText, setLargeText] = useState(false)
  const [offlineSim, setOfflineSim] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [userContact, setUserContact] = useState('0912345678（陳冠宇）')
  const [pendingStartIntent, setPendingStartIntent] = useState<{
    routeId: string
    startDate: string
    endDate: string
  } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted))
    } catch {
      // Ignore storage quota issues
    }
  }, [persisted])

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText)
  }, [largeText])

  const activeTab: MainTab =
    view.name === 'trips' || view.name === 'trip-pass' || view.name === 'offline-pass'
      ? 'trips'
      : view.name === 'contacts'
        ? 'contacts'
        : 'explore'

  const hideMobileTabBar =
    view.name === 'wizard' ||
    view.name === 'route-detail' ||
    view.name === 'offline-pass' ||
    view.name === 'member-self-fill'

  const createAndOpenDraft = (routeId: string, startDate: string, endDate: string) => {
    const route = TAIWAN_ROUTES.find((r) => r.id === routeId) || TAIWAN_ROUTES[0]
    const defaultTemplate = route.templates[0]
    const leader = persisted.savedMembers.find((m) => m.isLeader) || persisted.savedMembers[0]
    const newDraft: ApplicationDraft = {
      id: `draft-${Date.now()}`,
      routeId: route.id,
      startDate,
      endDate,
      templateId: defaultTemplate.id,
      partySize: 2,
      daysPlan: defaultTemplate.plan.map((p) => ({ ...p })),
      members: leader ? [{ ...leader, isLeader: true, status: 'complete' }] : [],
      watcher: persisted.savedWatchers[0] || {
        id: 'w-default',
        name: '',
        relation: '',
        phone: '',
        email: '',
      },
      autoNotifyWatcher: true,
      latestReturnTime: route.defaultDays === 1 ? '18:30' : '19:00',
      checkedSafetyIds: [],
      soloConfirmed: false,
      currentStep: 1,
      updatedAt: nowTimeStamp(),
      inviteCode: `TW-${String(Math.floor(1000 + Math.random() * 9000))}`,
    }

    setPersisted((prev) => ({ ...prev, drafts: [newDraft, ...prev.drafts] }))
    setView({ name: 'wizard', draftId: newDraft.id })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleStartApplication = (routeId: string, startDate: string, endDate: string) => {
    if (!isAuthenticated) {
      setPendingStartIntent({ routeId, startDate, endDate })
      return
    }
    createAndOpenDraft(routeId, startDate, endDate)
  }

  const handleAuthenticated = (contact: string, userName: string) => {
    setIsAuthenticated(true)
    setUserContact(`${contact}（${userName}）`)
    if (pendingStartIntent) {
      const intent = pendingStartIntent
      setPendingStartIntent(null)
      createAndOpenDraft(intent.routeId, intent.startDate, intent.endDate)
    }
  }

  const handleUpdateDraft = (draftId: string, updater: (prev: ApplicationDraft) => ApplicationDraft) => {
    setPersisted((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) =>
        d.id === draftId ? { ...updater(d), updatedAt: nowTimeStamp() } : d
      ),
    }))
  }

  const handleSubmitDraft = (draftId: string) => {
    const draft = persisted.drafts.find((d) => d.id === draftId)
    if (!draft) return
    const route = TAIWAN_ROUTES.find((r) => r.id === draft.routeId) || TAIWAN_ROUTES[0]
    const randomSuffix = Math.floor(1000 + Math.random() * 9000)
    const prefix = route.id === 'yushan-main' ? 'YS' : route.id === 'jiaming-lake' ? 'JM' : 'BD'
    const masterCode = `TW-2026-${prefix}${randomSuffix}`

    const newTrip: SubmittedTrip = {
      id: `trip-${Date.now()}`,
      masterCode,
      routeId: route.id,
      routeName: route.name,
      startDate: draft.startDate,
      endDate: draft.endDate,
      days: draft.daysPlan.length,
      nights: Math.max(0, draft.daysPlan.length - 1),
      lifecycle: route.policeOnly || route.noPermitRequired ? 'approved-ready' : 'approved-locked',
      daysUntilDownload: route.downloadDaysBefore,
      downloadOpenDate: `${addDays(draft.startDate, -route.downloadDaysBefore)} 07:00`,
      latestReturnDateTime: `${draft.endDate} ${draft.latestReturnTime}`,
      watcher: draft.watcher,
      watcherNotifiedAt: nowTimeStamp(),
      members: draft.members,
      daysPlan: draft.daysPlan,
      agencyStatuses:
        route.noPermitRequired
          ? [
              {
                agency: '山行通安全留守系統',
                permitTitle: '免證山域・行前留守與平安回報登錄',
                type: 'police-entry',
                status: 'approved',
                officialCode: `SAFE-2026-${randomSuffix}`,
                updatedAt: nowTimeStamp(),
              },
            ]
          : route.permits.map((p, idx) => ({
              agency: p.agency,
              permitTitle: p.title,
              type: p.type,
              status:
                route.policeOnly || route.parkOnly
                  ? 'approved'
                  : p.autoLinked
                    ? 'auto-linked'
                    : idx === 1
                      ? 'lottery-won'
                      : 'approved',
              officialCode:
                p.type === 'police-entry'
                  ? `NPA-115-${randomSuffix}82`
                  : p.type === 'forestry-hut'
                    ? `HUT-2026-${randomSuffix}`
                    : p.type === 'nature-reserve'
                      ? `RSV-2026-${randomSuffix}`
                      : `NP-115-${randomSuffix}`,
              updatedAt: nowTimeStamp(),
            })),
      submittedAt: nowTimeStamp(),
    }

    setPersisted((prev) => ({
      ...prev,
      trips: [newTrip, ...prev.trips],
      drafts: prev.drafts.filter((d) => d.id !== draftId),
    }))
    setView({ name: 'trip-pass', tripId: newTrip.id })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pendingRoute = pendingStartIntent
    ? TAIWAN_ROUTES.find((r) => r.id === pendingStartIntent.routeId)
    : undefined

  return (
    <div className="min-h-screen bg-[#f6f7f4] text-[#141a17]">
      {/* Desktop Left Structural Rail (Committed Deep Cypress Pine) */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col justify-between bg-[#164235] text-white lg:flex">
        <div>
          <div className="border-b border-white/15 px-5 py-5">
            <button
              type="button"
              onClick={() => setView({ name: 'explore' })}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded bg-white/15 text-white">
                <Mountain className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-bold tracking-tight text-white">山行通</p>
                <p className="text-xs font-medium text-[#c2dcd1]">Taiwan Trail Pass</p>
              </div>
            </button>
          </div>

          <nav aria-label="主導覽" className="space-y-1 p-3">
            {(
              [
                { id: 'explore', label: '探索與申請', icon: Compass, view: { name: 'explore' as const } },
                {
                  id: 'trips',
                  label: `我的行程 (${persisted.trips.length})`,
                  icon: TicketCheck,
                  view: { name: 'trips' as const },
                },
                {
                  id: 'contacts',
                  label: `隊員與留守人 (${persisted.savedMembers.length})`,
                  icon: Users,
                  view: { name: 'contacts' as const },
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.view)}
                  className={`flex min-h-[46px] w-full items-center gap-3 rounded px-3.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-white text-[#141a17]'
                      : 'text-[#d8ebe3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Desktop Rail Utility Footer: Senior A+ Mode, Guest Toggle, Offline Sim */}
        <div className="space-y-2 border-t border-white/15 p-4 text-xs">
          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            aria-pressed={largeText}
            className={`flex min-h-[40px] w-full items-center justify-between rounded border px-3 font-semibold ${
              largeText
                ? 'border-white bg-white text-[#141a17]'
                : 'border-white/25 bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Type className="h-3.5 w-3.5" aria-hidden="true" />
              高齡大字模式
            </span>
            <span>{largeText ? 'A+ 開' : '標準'}</span>
          </button>

          <button
            type="button"
            onClick={() => setOfflineSim((v) => !v)}
            aria-pressed={offlineSim}
            className={`flex min-h-[40px] w-full items-center justify-between rounded border px-3 font-semibold ${
              offlineSim
                ? 'border-[#f3c7a7] bg-[#fef3eb] text-[#9a3c09]'
                : 'border-white/25 bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              模擬山區離線
            </span>
            <span>{offlineSim ? '離線中' : '連線'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAuthenticated((v) => !v)}
            className="flex min-h-[40px] w-full items-center justify-between rounded border border-white/20 px-3 text-[#d8ebe3] hover:bg-white/10"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <UserCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isAuthenticated ? '陳冠宇（主揪）' : '訪客模式'}
            </span>
            <span className="underline">切換</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-[#d4ddd6] bg-[#164235] px-4 py-3 text-white lg:hidden">
        <button
          type="button"
          onClick={() => setView({ name: 'explore' })}
          className="flex items-center gap-2 text-left"
        >
          <Mountain className="h-5 w-5 text-white" aria-hidden="true" />
          <span className="text-base font-bold tracking-tight">山行通</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            aria-pressed={largeText}
            className={`min-h-[38px] rounded border px-2.5 text-xs font-bold ${
              largeText
                ? 'border-white bg-white text-[#141a17]'
                : 'border-white/30 bg-white/10 text-white'
            }`}
          >
            {largeText ? 'A+ 大字' : 'A+'}
          </button>
          <button
            type="button"
            onClick={() => setOfflineSim((v) => !v)}
            aria-pressed={offlineSim}
            aria-label="切換模擬離線模式"
            className={`flex h-[38px] w-[38px] items-center justify-center rounded border ${
              offlineSim
                ? 'border-[#f3c7a7] bg-[#fef3eb] text-[#9a3c09]'
                : 'border-white/30 bg-white/10 text-white'
            }`}
          >
            <WifiOff className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsAuthenticated((v) => !v)}
            className="min-h-[38px] rounded border border-white/30 bg-white/10 px-2.5 text-xs font-semibold text-white"
          >
            {isAuthenticated ? '主揪' : '訪客'}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="lg:pl-60">
        {/* Offline Resilient Banner */}
        {offlineSim && (
          <div
            role="status"
            className="no-print border-b border-[#f3c7a7] bg-[#fef3eb] px-4 py-2.5 text-xs font-semibold text-[#9a3c09] sm:px-6"
          >
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                目前處於離線模式：已載入本機快取之電子入山憑證與草稿，表單編輯仍會安全暫存。
              </span>
              <button
                type="button"
                onClick={() => setOfflineSim(false)}
                className="shrink-0 underline"
              >
                恢復連線
              </button>
            </div>
          </div>
        )}

        <div
          className={`mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${
            hideMobileTabBar ? '' : 'pb-24 lg:pb-10'
          }`}
        >
          {view.name === 'explore' && (
            <RouteExploreView
              categories={MOUNTAIN_CATEGORIES}
              routes={TAIWAN_ROUTES}
              drafts={persisted.drafts}
              onSelectRoute={(routeId) => {
                setView({ name: 'route-detail', routeId })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onResumeDraft={(draftId) => {
                setView({ name: 'wizard', draftId })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          )}

          {view.name === 'route-detail' && (() => {
            const route =
              TAIWAN_ROUTES.find((r) => r.id === view.routeId) || TAIWAN_ROUTES[0]
            return (
              <RouteDetailCalendarView
                route={route}
                waitlistDates={persisted.waitlistDates}
                onToggleWaitlist={(dateKey) =>
                  setPersisted((prev) => ({
                    ...prev,
                    waitlistDates: prev.waitlistDates.includes(dateKey)
                      ? prev.waitlistDates.filter((k) => k !== dateKey)
                      : [...prev.waitlistDates, dateKey],
                  }))
                }
                onBack={() => setView({ name: 'explore' })}
                onStartApplication={handleStartApplication}
              />
            )
          })()}

          {view.name === 'wizard' && (() => {
            const draft = persisted.drafts.find((d) => d.id === view.draftId)
            if (!draft) {
              return (
                <div className="rounded-lg border border-[#d4ddd6] bg-white p-6 text-center">
                  <p className="font-semibold">找不到此草稿，請返回路線列表重新選擇。</p>
                  <button
                    type="button"
                    onClick={() => setView({ name: 'explore' })}
                    className="mt-4 min-h-[44px] rounded bg-[#164235] px-4 text-sm font-semibold text-white"
                  >
                    返回路線探索
                  </button>
                </div>
              )
            }
            const route =
              TAIWAN_ROUTES.find((r) => r.id === draft.routeId) || TAIWAN_ROUTES[0]
            return (
              <ApplicationWizard
                draft={draft}
                route={route}
                savedMembers={persisted.savedMembers}
                savedWatchers={persisted.savedWatchers}
                userContact={userContact}
                returnToSummary={Boolean(view.returnToSummary)}
                onUpdateDraft={(updater) => handleUpdateDraft(draft.id, updater)}
                onOpenSelfFill={(memberId) => {
                  setView({ name: 'member-self-fill', draftId: draft.id, memberId })
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                onSubmitApplication={() => handleSubmitDraft(draft.id)}
                onExitToExplore={() => setView({ name: 'explore' })}
                onClearReturnToSummary={() =>
                  setView({ name: 'wizard', draftId: draft.id, returnToSummary: false })
                }
                onJumpStepForEdit={(step) => {
                  handleUpdateDraft(draft.id, (prev) => ({ ...prev, currentStep: step }))
                  setView({ name: 'wizard', draftId: draft.id, returnToSummary: true })
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            )
          })()}

          {view.name === 'member-self-fill' && (() => {
            const draft = persisted.drafts.find((d) => d.id === view.draftId)
            const member = draft?.members.find((m) => m.id === view.memberId)
            if (!draft || !member) return null
            const route =
              TAIWAN_ROUTES.find((r) => r.id === draft.routeId) || TAIWAN_ROUTES[0]
            return (
              <MemberSelfFillView
                draft={draft}
                route={route}
                member={member}
                onSubmitMember={(updated) => {
                  handleUpdateDraft(draft.id, (prev) => ({
                    ...prev,
                    members: prev.members.map((m) => (m.id === updated.id ? updated : m)),
                  }))
                }}
                onBackToLeader={() => {
                  handleUpdateDraft(draft.id, (prev) => ({ ...prev, currentStep: 3 }))
                  setView({ name: 'wizard', draftId: draft.id })
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            )
          })()}

          {view.name === 'trips' && (
            <MyTripsView
              trips={persisted.trips}
              drafts={persisted.drafts}
              routes={TAIWAN_ROUTES}
              onOpenTrip={(tripId) => {
                setView({ name: 'trip-pass', tripId })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onOpenOfflinePass={(tripId) => {
                setView({ name: 'offline-pass', tripId })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onResumeDraft={(draftId) => {
                setView({ name: 'wizard', draftId })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onDeleteDraft={(draftId) =>
                setPersisted((prev) => ({
                  ...prev,
                  drafts: prev.drafts.filter((d) => d.id !== draftId),
                }))
              }
              onGoExplore={() => setView({ name: 'explore' })}
            />
          )}

          {(view.name === 'trip-pass' || view.name === 'offline-pass') && (() => {
            const trip = persisted.trips.find((t) => t.id === view.tripId)
            if (!trip) return null
            const route =
              TAIWAN_ROUTES.find((r) => r.id === trip.routeId) || TAIWAN_ROUTES[0]
            return (
              <MountainPassView
                trip={trip}
                route={route}
                mode={view.name === 'offline-pass' ? 'offline' : 'pass'}
                onBack={() => setView({ name: 'trips' })}
                onOpenOfflineMode={() => {
                  setView({ name: 'offline-pass', tripId: trip.id })
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                onCloseOfflineMode={() => setView({ name: 'trip-pass', tripId: trip.id })}
                onChangeLifecycle={(tripId, next: TripLifecycleStatus) =>
                  setPersisted((prev) => ({
                    ...prev,
                    trips: prev.trips.map((t) =>
                      t.id === tripId
                        ? {
                            ...t,
                            lifecycle: next,
                            safeReturnAt: next === 'completed' ? nowTimeStamp() : t.safeReturnAt,
                          }
                        : t
                    ),
                  }))
                }
                onSafeReturnCheckIn={(tripId) =>
                  setPersisted((prev) => ({
                    ...prev,
                    trips: prev.trips.map((t) =>
                      t.id === tripId
                        ? { ...t, lifecycle: 'completed', safeReturnAt: nowTimeStamp() }
                        : t
                    ),
                  }))
                }
                onExtendReturnTime={(tripId, hours) =>
                  setPersisted((prev) => ({
                    ...prev,
                    trips: prev.trips.map((t) =>
                      t.id === tripId
                        ? { ...t, extendedHours: (t.extendedHours || 0) + hours }
                        : t
                    ),
                  }))
                }
                onRemoveMemberFromTrip={(tripId, memberId) =>
                  setPersisted((prev) => ({
                    ...prev,
                    trips: prev.trips.map((t) => {
                      if (t.id !== tripId || t.members.length <= 1) return t
                      const remaining = t.members.filter((m) => m.id !== memberId)
                      if (!remaining.some((m) => m.isLeader)) {
                        remaining[0] = { ...remaining[0], isLeader: true }
                      }
                      return { ...t, members: remaining }
                    }),
                  }))
                }
              />
            )
          })()}

          {view.name === 'contacts' && (
            <ContactsVaultView
              members={persisted.savedMembers}
              watchers={persisted.savedWatchers}
              onAddMember={(m) =>
                setPersisted((prev) => ({
                  ...prev,
                  savedMembers: [...prev.savedMembers, m],
                }))
              }
              onDeleteMember={(memberId) =>
                setPersisted((prev) => ({
                  ...prev,
                  savedMembers: prev.savedMembers.filter((m) => m.id !== memberId),
                }))
              }
              onAddWatcher={(w) =>
                setPersisted((prev) => ({
                  ...prev,
                  savedWatchers: [...prev.savedWatchers, w],
                }))
              }
              onDeleteWatcher={(watcherId) =>
                setPersisted((prev) => ({
                  ...prev,
                  savedWatchers: prev.savedWatchers.filter((w) => w.id !== watcherId),
                }))
              }
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom 3-Tab Navigation Bar */}
      {!hideMobileTabBar && (
        <nav
          aria-label="行動端主導覽"
          className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[#d4ddd6] bg-white lg:hidden"
        >
          <div className="mx-auto grid max-w-xl grid-cols-3">
            {(
              [
                { id: 'explore', label: '探索申請', icon: Compass, view: { name: 'explore' as const } },
                { id: 'trips', label: '我的行程', icon: TicketCheck, view: { name: 'trips' as const } },
                { id: 'contacts', label: '隊員名冊', icon: Users, view: { name: 'contacts' as const } },
              ] as const
            ).map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.view)}
                  className={`flex min-h-[58px] flex-col items-center justify-center gap-1 text-xs font-semibold ${
                    isActive ? 'text-[#164235]' : 'text-[#56665d]'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
        </nav>
      )}

      {/* Pre-Application Lightweight Auth Drawer (S2b) */}
      <AuthDrawer
        open={Boolean(pendingStartIntent)}
        routeName={pendingRoute?.name || ''}
        onClose={() => setPendingStartIntent(null)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  )
}

export default App
