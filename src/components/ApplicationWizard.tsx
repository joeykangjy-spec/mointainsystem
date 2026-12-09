import { useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Leaf,
  Link2,
  Minus,
  Plus,
  Send,
  Shield,
  ShieldAlert,
  Tent,
  Trash2,
  Trees,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import type {
  ApplicationDraft,
  HikerMember,
  RouteInfo,
  ValidationIssue,
  WatcherContact,
} from '../types'
import {
  addDays,
  formatShortDate,
  maskCredential,
  validateStep,
} from '../utils/validation'

interface ApplicationWizardProps {
  draft: ApplicationDraft
  route: RouteInfo
  savedMembers: HikerMember[]
  savedWatchers: WatcherContact[]
  userContact: string
  returnToSummary: boolean
  onUpdateDraft: (updater: (prev: ApplicationDraft) => ApplicationDraft) => void
  onOpenSelfFill: (memberId: string) => void
  onSubmitApplication: () => void
  onExitToExplore: () => void
  onClearReturnToSummary: () => void
  onJumpStepForEdit: (step: 1 | 2 | 3 | 4) => void
}

const STEP_LABELS = [
  { step: 1, short: '日期人數', full: '日期、人數與志願' },
  { step: 2, short: '每日行程', full: '每日行程與宿營點' },
  { step: 3, short: '隊伍名冊', full: '隊伍名冊與協作' },
  { step: 4, short: '留守安全', full: '留守人與安全檢核' },
  { step: 5, short: '總覽送出', full: '總覽核對與送出' },
] as const

const COUNTRIES = [
  '日本 Japan',
  '美國 United States',
  '香港 Hong Kong',
  '新加坡 Singapore',
  '加拿大 Canada',
  '德國 Germany',
  '其他外籍',
]

export function ApplicationWizard({
  draft,
  route,
  savedMembers,
  savedWatchers,
  userContact,
  returnToSummary,
  onUpdateDraft,
  onOpenSelfFill,
  onSubmitApplication,
  onExitToExplore,
  onClearReturnToSummary,
  onJumpStepForEdit,
}: ApplicationWizardProps) {
  const [issues, setIssues] = useState<ValidationIssue[]>([])
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null)
  const [showSavedPicker, setShowSavedPicker] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const requiredSafetyIds = route.safetyChecklist.map((s) => s.id)

  const focusField = (fieldId: string) => {
    const el = document.getElementById(fieldId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.focus()
    }
  }

  const handleNext = () => {
    const stepIssues = validateStep(draft.currentStep, draft, requiredSafetyIds)
    if (stepIssues.length > 0) {
      setIssues(stepIssues)
      // If an error is inside a collapsed member card, expand that member automatically!
      const memberErr = stepIssues.find((i) => i.fieldId.startsWith('member-'))
      if (memberErr) {
        const match = memberErr.fieldId.match(/^member-(.+?)-(?:name|id|country|passport|birth|phone|address|em-name|em-phone|card)$/)
        if (match) setExpandedMemberId(match[1])
      }
      setTimeout(() => focusField(stepIssues[0].fieldId), 60)
      return
    }
    setIssues([])
    if (returnToSummary && draft.currentStep < 5) {
      onClearReturnToSummary()
      onUpdateDraft((prev) => ({ ...prev, currentStep: 5 }))
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (draft.currentStep < 5) {
      onUpdateDraft((prev) => ({
        ...prev,
        currentStep: (prev.currentStep + 1) as 1 | 2 | 3 | 4 | 5,
      }))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handlePrev = () => {
    setIssues([])
    if (returnToSummary) {
      onClearReturnToSummary()
      onUpdateDraft((prev) => ({ ...prev, currentStep: 5 }))
      return
    }
    if (draft.currentStep > 1) {
      onUpdateDraft((prev) => ({
        ...prev,
        currentStep: (prev.currentStep - 1) as 1 | 2 | 3 | 4 | 5,
      }))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleFinalSubmit = () => {
    // Re-validate all 4 steps before final dispatch
    for (const s of [1, 2, 3, 4] as const) {
      const check = validateStep(s, draft, requiredSafetyIds)
      if (check.length > 0) {
        setIssues(check)
        onUpdateDraft((prev) => ({ ...prev, currentStep: s }))
        setTimeout(() => focusField(check[0].fieldId), 80)
        return
      }
    }
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      onSubmitApplication()
    }, 450)
  }

  const handleAddSavedMember = (member: HikerMember) => {
    onUpdateDraft((prev) => {
      if (prev.members.some((m) => m.id === member.id)) return prev
      const nextMembers = [
        ...prev.members,
        {
          ...member,
          isLeader: prev.members.length === 0,
          status: 'complete' as const,
        },
      ]
      return {
        ...prev,
        members: nextMembers,
        partySize: Math.max(prev.partySize, Math.min(nextMembers.length, route.maxPartySize)),
      }
    })
  }

  const handleAddManualMember = () => {
    const newId = `mem-manual-${Date.now()}`
    const newMember: HikerMember = {
      id: newId,
      name: '',
      nationalityType: 'TW',
      nationalId: '',
      passportNumber: '',
      country: '台灣',
      birthDate: '',
      phone: '',
      address: '',
      emergencyName: '',
      emergencyPhone: '',
      isLeader: draft.members.length === 0,
      status: 'incomplete',
    }
    onUpdateDraft((prev) => ({
      ...prev,
      members: [...prev.members, newMember],
      partySize: Math.max(prev.partySize, Math.min(prev.members.length + 1, route.maxPartySize)),
    }))
    setExpandedMemberId(newId)
  }

  const handleCreatePendingInvite = () => {
    const existingPending = draft.members.find((m) => m.status === 'pending-invite')
    if (existingPending) {
      onOpenSelfFill(existingPending.id)
      return
    }
    const inviteId = `mem-invite-${Date.now()}`
    const placeholder: HikerMember = {
      id: inviteId,
      name: `受邀隊員 ${draft.members.length + 1}（待自助填報）`,
      nationalityType: 'TW',
      nationalId: '',
      passportNumber: '',
      country: '台灣',
      birthDate: '',
      phone: '',
      address: '',
      emergencyName: '',
      emergencyPhone: '',
      isLeader: false,
      status: 'pending-invite',
      inviteLabel: '已建立 LINE 自助填報連結',
    }
    onUpdateDraft((prev) => ({
      ...prev,
      members: [...prev.members, placeholder],
      partySize: Math.max(prev.partySize, Math.min(prev.members.length + 1, route.maxPartySize)),
    }))
    onOpenSelfFill(inviteId)
  }

  const handleCopyInviteLink = () => {
    const url = `https://trailpass.tw/invite/${draft.inviteCode || 'TW-2026-JOIN'}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {})
    }
    // Also ensure there's a pending slot if roster < partySize
    if (
      draft.members.length < draft.partySize &&
      !draft.members.some((m) => m.status === 'pending-invite')
    ) {
      const inviteId = `mem-invite-${Date.now()}`
      onUpdateDraft((prev) => ({
        ...prev,
        members: [
          ...prev.members,
          {
            id: inviteId,
            name: `受邀隊員 ${prev.members.length + 1}（已發 LINE 邀請）`,
            nationalityType: 'TW',
            nationalId: '',
            passportNumber: '',
            country: '台灣',
            birthDate: '',
            phone: '',
            address: '',
            emergencyName: '',
            emergencyPhone: '',
            isLeader: false,
            status: 'pending-invite',
            inviteLabel: '待隊員透過連結填寫個人資料',
          },
        ],
      }))
    }
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2600)
  }

  const updateMemberField = (memberId: string, patch: Partial<HikerMember>) => {
    onUpdateDraft((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, ...patch, status: 'complete' } : m
      ),
    }))
  }

  const removeMember = (memberId: string) => {
    onUpdateDraft((prev) => {
      const remaining = prev.members.filter((m) => m.id !== memberId)
      if (remaining.length > 0 && !remaining.some((m) => m.isLeader)) {
        remaining[0] = { ...remaining[0], isLeader: true }
      }
      return { ...prev, members: remaining }
    })
  }

  const setLeader = (memberId: string) => {
    onUpdateDraft((prev) => ({
      ...prev,
      members: prev.members.map((m) => ({ ...m, isLeader: m.id === memberId })),
    }))
  }

  const completeCount = draft.members.filter((m) => m.status !== 'pending-invite' && m.name.trim()).length
  const pendingInviteMember = draft.members.find((m) => m.status === 'pending-invite')
  const nextStepShort = STEP_LABELS.find((s) => s.step === draft.currentStep + 1)?.short ?? ''

  return (
    <div className="space-y-5 pb-28 lg:pb-12">
      {/* Top Wizard Header + Silent Autosave Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4ddd6] pb-3">
        <button
          type="button"
          onClick={onExitToExplore}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded px-2 -ml-2 text-sm font-semibold text-[#3c4a42] hover:bg-[#edf1ee] hover:text-[#141a17]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>暫存並離開</span>
        </button>
        <span
          aria-live="polite"
          className="inline-flex items-center gap-1.5 rounded bg-[#eaf7f0] px-2.5 py-1 text-xs font-semibold text-[#145337]"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>草稿已自動儲存（{draft.updatedAt}）</span>
        </span>
      </div>

      {/* Stepper Bar (Sequence carries required user orientation) */}
      <nav aria-label="申請步驟進度" className="rounded-lg border border-[#d4ddd6] bg-white p-3 sm:p-4">
        <ol className="grid grid-cols-5 gap-1.5">
          {STEP_LABELS.map((item) => {
            const isCurrent = draft.currentStep === item.step
            const isDone = draft.currentStep > item.step
            return (
              <li key={item.step}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.step < draft.currentStep) {
                      setIssues([])
                      onUpdateDraft((prev) => ({ ...prev, currentStep: item.step }))
                    }
                  }}
                  disabled={item.step > draft.currentStep}
                  className={`flex w-full flex-col items-center gap-1 rounded px-1 py-2 text-center transition-colors ${
                    isCurrent
                      ? 'bg-[#164235] text-white'
                      : isDone
                        ? 'bg-[#edf6f2] text-[#164235] hover:bg-[#d8ebe3]'
                        : 'bg-[#f6f7f4] text-[#56665d]'
                  }`}
                >
                  <span className="tabular-nums text-xs font-bold">
                    {isDone ? '✓' : item.step} / 5
                  </span>
                  <span className="text-xs font-semibold leading-tight">
                    {item.short}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Main Layout: 65% Active Form / 35% Persistent Summary Rail on Desktop */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="animate-step space-y-5 lg:col-span-8">
          {/* GOV.UK High-Contrast Error Summary Box */}
          {issues.length > 0 && (
            <div
              role="alert"
              className="rounded-lg border-2 border-[#b42318] bg-[#fef2f2] p-4 text-sm text-[#991b1b]"
            >
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>請修正以下 {issues.length} 項問題後再繼續</span>
              </div>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-6">
                {issues.map((issue) => (
                  <li key={`${issue.fieldId}-${issue.message}`}>
                    <button
                      type="button"
                      onClick={() => focusField(issue.fieldId)}
                      className="text-left font-semibold underline hover:text-[#7a1610]"
                    >
                      {issue.label}：{issue.message}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* STEP 1: Date, Party Size & Second Choice */}
          {draft.currentStep === 1 && (
            <section className="space-y-6 rounded-lg border border-[#d4ddd6] bg-white p-5 sm:p-6">
              <div>
                <h1 className="text-xl font-bold text-[#141a17] sm:text-2xl">
                  確認入山日期與隊伍人數
                </h1>
                <p className="mt-1 text-sm text-[#3c4a42]">
                  {route.name}・系統已自動對應 {route.permits.length} 項必要證件。
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-y border-[#d4ddd6] py-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="step1-date" className="mb-1.5 block text-sm font-semibold text-[#141a17]">
                    入山日期
                  </label>
                  <input
                    id="step1-date"
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => {
                      const nextStart = e.target.value
                      const template =
                        route.templates.find((t) => t.id === draft.templateId) || route.templates[0]
                      onUpdateDraft((prev) => ({
                        ...prev,
                        startDate: nextStart,
                        endDate: addDays(nextStart, template.days - 1),
                      }))
                    }}
                    className="tabular-nums min-h-[48px] w-full rounded border border-[#93a499] bg-white px-3 text-base font-medium"
                  />
                </div>
                <div>
                  <span className="mb-1.5 block text-sm font-semibold text-[#141a17]">
                    預計下山日期
                  </span>
                  <div className="tabular-nums flex min-h-[48px] items-center rounded border border-[#d4ddd6] bg-[#f6f7f4] px-3 text-base font-semibold text-[#141a17]">
                    {formatShortDate(draft.endDate)}（共 {draft.daysPlan.length} 天）
                  </div>
                </div>
              </div>

              {/* Party Size Stepper */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label htmlFor="step1-party-size" className="block text-base font-bold text-[#141a17]">
                      隊伍總人數（含領隊）
                    </label>
                    <p className="text-xs text-[#56665d]">
                      本路線法定單隊人數上限為 {route.maxPartySize} 人；若超過須拆分為 2 隊申請。
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={draft.partySize <= 1}
                      onClick={() =>
                        onUpdateDraft((prev) => ({
                          ...prev,
                          partySize: Math.max(1, prev.partySize - 1),
                        }))
                      }
                      aria-label="減少隊伍人數"
                      className="flex h-12 w-12 items-center justify-center rounded border border-[#93a499] bg-white text-[#141a17] hover:bg-[#edf1ee] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-5 w-5" />
                    </button>
                    <output
                      id="step1-party-size"
                      className="tabular-nums min-w-[3.5rem] text-center text-xl font-bold text-[#141a17]"
                    >
                      {draft.partySize} 人
                    </output>
                    <button
                      type="button"
                      disabled={draft.partySize >= route.maxPartySize}
                      onClick={() =>
                        onUpdateDraft((prev) => ({
                          ...prev,
                          partySize: Math.min(route.maxPartySize, prev.partySize + 1),
                        }))
                      }
                      aria-label="增加隊伍人數"
                      className="flex h-12 w-12 items-center justify-center rounded border border-[#93a499] bg-white text-[#141a17] hover:bg-[#edf1ee] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Solo Hiker Edge-Case Safeguard */}
                {draft.partySize === 1 && (
                  <div className="flex items-start gap-3 rounded border border-[#e08b4f] bg-[#fef3eb] p-4 text-sm text-[#9a3c09]">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="font-bold">1 人獨攀安全強化提醒</p>
                      <p>
                        台灣山林開放允許獨攀，為保障您的搜救安全，步驟 4 將強制要求指定 1 名非本人之山下留守人，並建議開啟逾時未下山自動通報。
                      </p>
                    </div>
                  </div>
                )}

                {draft.partySize >= route.maxPartySize && (
                  <p className="text-xs font-semibold text-[#9a3c09]">
                    已達本路線單隊法定上限（{route.maxPartySize} 人）。
                  </p>
                )}
              </div>

              {/* Optional Second Choice Date for Lottery Routes */}
              {route.requiresLottery && (
                <div className="space-y-2 border-t border-[#d4ddd6] pt-5">
                  <label
                    htmlFor="step1-second-date"
                    className="block text-sm font-bold text-[#141a17]"
                  >
                    抽籤第二備選入山日（選填，提高中籤率）
                  </label>
                  <p className="text-xs text-[#3c4a42]">
                    若第一志願未中籤，系統將於同批次自動遞補抽籤此備選日期，免重新填表。
                  </p>
                  <input
                    id="step1-second-date"
                    type="date"
                    value={draft.secondChoiceDate || ''}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        secondChoiceDate: e.target.value || undefined,
                      }))
                    }
                    className="tabular-nums min-h-[46px] w-full max-w-xs rounded border border-[#93a499] bg-white px-3 text-base"
                  />
                </div>
              )}
            </section>
          )}

          {/* STEP 2: Pre-filled Official Daily Itinerary */}
          {draft.currentStep === 2 && (
            <section className="space-y-5 rounded-lg border border-[#d4ddd6] bg-white p-5 sm:p-6">
              <div>
                <h1 className="text-xl font-bold text-[#141a17] sm:text-2xl">
                  確認每日行程與宿營點
                </h1>
                <p className="mt-1 text-sm text-[#3c4a42]">
                  已自動帶入符合警政署與國家公園／林業署審核標準之合法路線站點，免手打地名、避免關鍵字退件。
                </p>
              </div>

              {/* Template Selector */}
              {route.templates.length > 1 && (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold text-[#141a17]">選擇標準天數範本</legend>
                  <div className="flex flex-wrap gap-2">
                    {route.templates.map((tpl) => {
                      const active = draft.templateId === tpl.id
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() =>
                            onUpdateDraft((prev) => ({
                              ...prev,
                              templateId: tpl.id,
                              daysPlan: tpl.plan.map((p) => ({ ...p })),
                              endDate: addDays(prev.startDate, tpl.days - 1),
                            }))
                          }
                          aria-pressed={active}
                          className={`min-h-[44px] rounded border px-3.5 text-sm font-semibold ${
                            active
                              ? 'border-[#164235] bg-[#164235] text-white'
                              : 'border-[#d4ddd6] bg-[#f6f7f4] text-[#3c4a42] hover:bg-white'
                          }`}
                        >
                          {tpl.label}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
              )}

              {/* Day-by-Day Structured Rows */}
              <div className="divide-y divide-[#d4ddd6] rounded-lg border border-[#d4ddd6]">
                {draft.daysPlan.map((dayItem, idx) => {
                  const dayDate = addDays(draft.startDate, idx)
                  const isLastDay = idx === draft.daysPlan.length - 1
                  return (
                    <div key={dayItem.day} className="space-y-3 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-[#141a17]">
                          第 {dayItem.day} 天・{formatShortDate(dayDate)}
                        </h2>
                        <span className="tabular-nums rounded bg-[#edf1ee] px-2.5 py-0.5 text-xs font-semibold text-[#3c4a42]">
                          預估 {dayItem.estimatedHours}
                        </span>
                      </div>

                      <div>
                        <label
                          htmlFor={`day-${dayItem.day}-route`}
                          className="mb-1 block text-xs font-semibold text-[#3c4a42]"
                        >
                          預定行經節點（官方系統核可地名）
                        </label>
                        <textarea
                          id={`day-${dayItem.day}-route`}
                          rows={2}
                          value={dayItem.routePoints}
                          onChange={(e) => {
                            const val = e.target.value
                            onUpdateDraft((prev) => ({
                              ...prev,
                              daysPlan: prev.daysPlan.map((d) =>
                                d.day === dayItem.day ? { ...d, routePoints: val } : d
                              ),
                            }))
                          }}
                          className="w-full rounded border border-[#93a499] px-3 py-2 text-sm text-[#141a17]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`day-${dayItem.day}-camp`}
                            className="mb-1 block text-xs font-semibold text-[#3c4a42]"
                          >
                            {isLastDay ? '下山／結束地點' : '當晚宿營山屋或營地（必填）'}
                          </label>
                          <input
                            id={`day-${dayItem.day}-camp`}
                            type="text"
                            value={dayItem.overnightCamp}
                            onChange={(e) => {
                              const val = e.target.value
                              onUpdateDraft((prev) => ({
                                ...prev,
                                daysPlan: prev.daysPlan.map((d) =>
                                  d.day === dayItem.day ? { ...d, overnightCamp: val } : d
                                ),
                              }))
                            }}
                            className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm text-[#141a17]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`day-${dayItem.day}-retreat`}
                            className="mb-1 block text-xs font-semibold text-[#3c4a42]"
                          >
                            撤退點／緊急避難計畫
                          </label>
                          <input
                            id={`day-${dayItem.day}-retreat`}
                            type="text"
                            value={dayItem.retreatPoint}
                            onChange={(e) => {
                              const val = e.target.value
                              onUpdateDraft((prev) => ({
                                ...prev,
                                daysPlan: prev.daysPlan.map((d) =>
                                  d.day === dayItem.day ? { ...d, retreatPoint: val } : d
                                ),
                              }))
                            }}
                            className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm text-[#141a17]"
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* STEP 3: Team Roster & LINE Collaborative Self-Fill */}
          {draft.currentStep === 3 && (
            <section className="space-y-5 rounded-lg border border-[#d4ddd6] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-[#141a17] sm:text-2xl">
                    填寫隊伍名冊（支援常用庫與隊員自助填報）
                  </h1>
                  <p className="mt-1 text-sm text-[#3c4a42]">
                    不用幫全隊手打身分證字號。從常用隊員庫一鍵帶入，或複製連結貼到 LINE 群組讓隊友自行填寫回流。
                  </p>
                </div>
                <div
                  id="step3-roster-count"
                  tabIndex={-1}
                  className="tabular-nums rounded border border-[#d4ddd6] bg-[#f6f7f4] px-3 py-1.5 text-sm font-bold text-[#141a17]"
                >
                  已填妥 {completeCount} / {draft.partySize} 人
                </div>
              </div>

              {/* Roster Count Sync Helper if mismatch */}
              {draft.members.length !== draft.partySize && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#b7d4ec] bg-[#edf5fc] px-4 py-3 text-sm text-[#164a73]">
                  <span>
                    步驟 1 設定人數為 <strong>{draft.partySize} 人</strong>，目前名冊有{' '}
                    <strong>{draft.members.length} 人</strong>。
                  </span>
                  {draft.members.length >= 1 && draft.members.length <= route.maxPartySize && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateDraft((prev) => ({ ...prev, partySize: prev.members.length }))
                      }
                      className="min-h-[38px] rounded border border-[#1b5482] bg-white px-3 text-xs font-bold text-[#1b5482] hover:bg-[#dcebf8]"
                    >
                      改以目前 {draft.members.length} 人為準
                    </button>
                  )}
                </div>
              )}

              {/* Primary Collaboration Actions Bar */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setShowSavedPicker(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded border border-[#164235] bg-[#edf6f2] px-3.5 text-sm font-semibold text-[#164235] hover:bg-[#d8ebe3]"
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  <span>從常用隊員庫帶入</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded border border-[#93a499] bg-white px-3.5 text-sm font-semibold text-[#141a17] hover:bg-[#edf1ee]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-[#166544]" aria-hidden="true" />
                      <span className="text-[#166544]">已複製 LINE 邀請連結</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>複製隊員自助填報連結</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleAddManualMember}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded border border-[#93a499] bg-white px-3.5 text-sm font-semibold text-[#141a17] hover:bg-[#edf1ee]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>手動新增隊員</span>
                </button>
              </div>

              {/* Interactive Dual-Perspective Demo Callout for LINE Self-Fill */}
              <div className="flex flex-col gap-3 rounded border border-[#d4ddd6] bg-[#f6f7f4] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5 text-xs text-[#3c4a42]">
                  <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-[#164235]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#141a17]">
                      體驗雙視角：隊員從 LINE 點開自助填報（免登入）
                    </p>
                    <p>
                      邀請連結：<span className="tabular-nums font-medium">trailpass.tw/invite/{draft.inviteCode || 'TW-2026-JOIN'}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCreatePendingInvite}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded bg-[#164235] px-3.5 text-xs font-semibold text-white hover:bg-[#1e5645]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {pendingInviteMember ? '點開待填隊員視角（S5）' : '模擬新隊友點開填報（S5）'}
                  </span>
                </button>
              </div>

              {/* Member Roster List (flat divided list, zero nested cards) */}
              <div className="divide-y divide-[#d4ddd6] rounded-lg border border-[#d4ddd6]">
                {draft.members.map((member, index) => {
                  const isExpanded = expandedMemberId === member.id
                  const isPending = member.status === 'pending-invite'
                  return (
                    <div key={member.id} id={`member-${member.id}-card`} tabIndex={-1} className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums text-xs font-bold text-[#56665d]">
                            #{index + 1}
                          </span>
                          <span className="text-base font-bold text-[#141a17]">
                            {member.name || '未命名隊員'}
                          </span>
                          {member.isLeader && (
                            <span className="rounded bg-[#164235] px-2 py-0.5 text-xs font-semibold text-white">
                              領隊
                            </span>
                          )}
                          {member.nationalityType === 'FOREIGN' && !isPending && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#edf5fc] px-2 py-0.5 text-xs font-semibold text-[#164a73]">
                              <Globe className="h-3 w-3" aria-hidden="true" />
                              外籍護照
                            </span>
                          )}
                          {isPending ? (
                            <span className="inline-flex items-center gap-1 rounded border border-[#f3c7a7] bg-[#fef3eb] px-2 py-0.5 text-xs font-semibold text-[#9a3c09]">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              待隊員回填
                            </span>
                          ) : (
                            <span className="tabular-nums text-xs text-[#56665d]">
                              {maskCredential(member)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {isPending && (
                            <button
                              type="button"
                              onClick={() => onOpenSelfFill(member.id)}
                              className="min-h-[40px] rounded border border-[#164235] bg-[#edf6f2] px-2.5 text-xs font-semibold text-[#164235] hover:bg-[#d8ebe3]"
                            >
                              模擬對方填寫
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMemberId(isExpanded ? null : member.id)
                            }
                            aria-expanded={isExpanded}
                            className="inline-flex min-h-[40px] items-center gap-1 rounded border border-[#d4ddd6] bg-white px-2.5 text-xs font-semibold text-[#141a17] hover:bg-[#edf1ee]"
                          >
                            <span>{isExpanded ? '收合' : isPending ? '改由主揪代填' : '編輯'}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                          {draft.members.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeMember(member.id)}
                              aria-label={`移除隊員 ${member.name}`}
                              className="flex h-10 w-10 items-center justify-center rounded text-[#56665d] hover:bg-[#fef2f2] hover:text-[#b42318]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {!isExpanded && !isPending && (
                        <p className="mt-1 text-xs text-[#56665d]">
                          緊急聯絡人：{member.emergencyName || '未填'}（{member.emergencyPhone || '未填'}）
                        </p>
                      )}

                      {/* Expanded Member Form */}
                      {isExpanded && (
                        <div className="mt-4 space-y-4 border-t border-[#e4ebe6] pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {/* Nationality Toggle */}
                            <div className="inline-flex rounded border border-[#d4ddd6] bg-[#f6f7f4] p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateMemberField(member.id, {
                                    nationalityType: 'TW',
                                    country: '台灣',
                                  })
                                }
                                className={`min-h-[36px] rounded px-3 text-xs font-semibold ${
                                  member.nationalityType === 'TW'
                                    ? 'bg-[#164235] text-white'
                                    : 'text-[#3c4a42]'
                                }`}
                              >
                                本國籍（身分證）
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateMemberField(member.id, {
                                    nationalityType: 'FOREIGN',
                                    country:
                                      member.country === '台灣' || !member.country
                                        ? '日本 Japan'
                                        : member.country,
                                  })
                                }
                                className={`min-h-[36px] rounded px-3 text-xs font-semibold ${
                                  member.nationalityType === 'FOREIGN'
                                    ? 'bg-[#164235] text-white'
                                    : 'text-[#3c4a42]'
                                }`}
                              >
                                外籍人士（護照）
                              </button>
                            </div>

                            {!member.isLeader && (
                              <button
                                type="button"
                                onClick={() => setLeader(member.id)}
                                className="text-xs font-semibold text-[#164235] underline"
                              >
                                設為本隊領隊
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor={`member-${member.id}-name`}
                                className="mb-1 block text-xs font-semibold text-[#141a17]"
                              >
                                {member.nationalityType === 'FOREIGN' ? '護照英文姓名' : '真實姓名'}
                              </label>
                              <input
                                id={`member-${member.id}-name`}
                                type="text"
                                value={member.name}
                                onChange={(e) =>
                                  updateMemberField(member.id, { name: e.target.value })
                                }
                                className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                              />
                            </div>

                            {member.nationalityType === 'TW' ? (
                              <div>
                                <label
                                  htmlFor={`member-${member.id}-id`}
                                  className="mb-1 block text-xs font-semibold text-[#141a17]"
                                >
                                  身分證字號
                                </label>
                                <input
                                  id={`member-${member.id}-id`}
                                  type="text"
                                  value={member.nationalId}
                                  onChange={(e) =>
                                    updateMemberField(member.id, {
                                      nationalId: e.target.value.toUpperCase(),
                                    })
                                  }
                                  placeholder="例如 A123456789"
                                  className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm uppercase"
                                />
                              </div>
                            ) : (
                              <>
                                <div>
                                  <label
                                    htmlFor={`member-${member.id}-country`}
                                    className="mb-1 block text-xs font-semibold text-[#141a17]"
                                  >
                                    國籍 Nationality
                                  </label>
                                  <select
                                    id={`member-${member.id}-country`}
                                    value={member.country}
                                    onChange={(e) =>
                                      updateMemberField(member.id, { country: e.target.value })
                                    }
                                    className="min-h-[44px] w-full rounded border border-[#93a499] bg-white px-3 text-sm"
                                  >
                                    {COUNTRIES.map((c) => (
                                      <option key={c} value={c}>
                                        {c}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label
                                    htmlFor={`member-${member.id}-passport`}
                                    className="mb-1 block text-xs font-semibold text-[#141a17]"
                                  >
                                    護照號碼 Passport No.
                                  </label>
                                  <input
                                    id={`member-${member.id}-passport`}
                                    type="text"
                                    value={member.passportNumber}
                                    onChange={(e) =>
                                      updateMemberField(member.id, {
                                        passportNumber: e.target.value.toUpperCase(),
                                      })
                                    }
                                    placeholder="6–12 碼英數字"
                                    className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm uppercase"
                                  />
                                </div>
                              </>
                            )}

                            <div>
                              <label
                                htmlFor={`member-${member.id}-birth`}
                                className="mb-1 block text-xs font-semibold text-[#141a17]"
                              >
                                出生年月日
                              </label>
                              <input
                                id={`member-${member.id}-birth`}
                                type="date"
                                value={member.birthDate}
                                onChange={(e) =>
                                  updateMemberField(member.id, { birthDate: e.target.value })
                                }
                                className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`member-${member.id}-phone`}
                                className="mb-1 block text-xs font-semibold text-[#141a17]"
                              >
                                行動電話
                              </label>
                              <input
                                id={`member-${member.id}-phone`}
                                type="tel"
                                value={member.phone}
                                onChange={(e) =>
                                  updateMemberField(member.id, { phone: e.target.value })
                                }
                                className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label
                                htmlFor={`member-${member.id}-address`}
                                className="mb-1 block text-xs font-semibold text-[#141a17]"
                              >
                                通訊地址（外籍可填在台住宿地址）
                              </label>
                              <input
                                id={`member-${member.id}-address`}
                                type="text"
                                value={member.address}
                                onChange={(e) =>
                                  updateMemberField(member.id, { address: e.target.value })
                                }
                                className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`member-${member.id}-em-name`}
                                className="mb-1 block text-xs font-semibold text-[#141a17]"
                              >
                                緊急聯絡人姓名（須為山下親友）
                              </label>
                              <input
                                id={`member-${member.id}-em-name`}
                                type="text"
                                value={member.emergencyName}
                                onChange={(e) =>
                                  updateMemberField(member.id, { emergencyName: e.target.value })
                                }
                                className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`member-${member.id}-em-phone`}
                                className="mb-1 block text-xs font-semibold text-[#141a17]"
                              >
                                緊急聯絡人電話（不可與同隊重複）
                              </label>
                              <input
                                id={`member-${member.id}-em-phone`}
                                type="tel"
                                value={member.emergencyPhone}
                                onChange={(e) =>
                                  updateMemberField(member.id, { emergencyPhone: e.target.value })
                                }
                                className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* STEP 4: Watcher Setup & Interactive Safety Checklist */}
          {draft.currentStep === 4 && (
            <section className="space-y-6 rounded-lg border border-[#d4ddd6] bg-white p-5 sm:p-6">
              <div>
                <h1 className="text-xl font-bold text-[#141a17] sm:text-2xl">
                  留守人設定與行前安全檢核
                </h1>
                <p className="mt-1 text-sm text-[#3c4a42]">
                  「留守人」是山下掌握全隊行程的聯絡窗口，若您超過預定時間未報平安，系統將主動通知留守人啟動確認與搜救通報。
                </p>
              </div>

              {/* Saved Watcher Quick Pick */}
              {savedWatchers.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#56665d]">
                    快速帶入常用留守人
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {savedWatchers.map((w) => {
                      const active = draft.watcher.phone === w.phone && draft.watcher.name === w.name
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() =>
                            onUpdateDraft((prev) => ({ ...prev, watcher: { ...w } }))
                          }
                          className={`min-h-[42px] rounded border px-3 text-sm font-semibold ${
                            active
                              ? 'border-[#164235] bg-[#edf6f2] text-[#164235]'
                              : 'border-[#d4ddd6] bg-[#f6f7f4] text-[#3c4a42] hover:bg-white'
                          }`}
                        >
                          {w.name}（{w.relation}）
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="watcher-name" className="mb-1 block text-sm font-semibold text-[#141a17]">
                    留守人姓名（不可為同隊隊員）
                  </label>
                  <input
                    id="watcher-name"
                    type="text"
                    value={draft.watcher.name}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        watcher: { ...prev.watcher, name: e.target.value },
                      }))
                    }
                    className="min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="watcher-phone" className="mb-1 block text-sm font-semibold text-[#141a17]">
                    留守人行動電話
                  </label>
                  <input
                    id="watcher-phone"
                    type="tel"
                    value={draft.watcher.phone}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        watcher: { ...prev.watcher, phone: e.target.value },
                      }))
                    }
                    className="tabular-nums min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="watcher-email" className="mb-1 block text-sm font-semibold text-[#141a17]">
                    留守人 Email（用於接收完整行程表）
                  </label>
                  <input
                    id="watcher-email"
                    type="email"
                    value={draft.watcher.email}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        watcher: { ...prev.watcher, email: e.target.value },
                      }))
                    }
                    className="min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="latest-return-time" className="mb-1 block text-sm font-semibold text-[#141a17]">
                    預定最晚平安下山回報時間（{formatShortDate(draft.endDate)}）
                  </label>
                  <select
                    id="latest-return-time"
                    value={draft.latestReturnTime}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({ ...prev, latestReturnTime: e.target.value }))
                    }
                    className="tabular-nums min-h-[46px] w-full rounded border border-[#93a499] bg-white px-3 text-base"
                  >
                    <option value="16:00">16:00（下午四點）</option>
                    <option value="17:30">17:30（下午五點半）</option>
                    <option value="18:30">18:30（傍晚六點半）</option>
                    <option value="19:00">19:00（晚間七點）</option>
                    <option value="20:30">20:30（晚間八點半）</option>
                  </select>
                </div>
              </div>

              {/* Plan My Walk Inspired Auto-Notify Toggle */}
              <label className="flex cursor-pointer items-start gap-3 rounded border border-[#b3dec7] bg-[#eaf7f0] p-4">
                <input
                  type="checkbox"
                  checked={draft.autoNotifyWatcher}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, autoNotifyWatcher: e.target.checked }))
                  }
                  className="mt-1 h-5 w-5 shrink-0 accent-[#164235]"
                />
                <span className="text-sm text-[#145337]">
                  <strong className="block">核准後自動發送完整行程摘要給留守人（簡訊／Email）</strong>
                  包含每日宿營點、全隊名單與預定最晚回報時間；若逾時未點「平安下山」，系統將自動提醒留守人。
                </span>
              </label>

              {/* Route-Specific Interactive Safety Checklist (replaces legal walls) */}
              <div className="space-y-3 border-t border-[#d4ddd6] pt-5">
                <h2 className="text-base font-bold text-[#141a17]">
                  本路線行前風險確認（請逐項確認）
                </h2>
                <div className="space-y-2.5">
                  {route.safetyChecklist.map((item) => {
                    const checked = draft.checkedSafetyIds.includes(item.id)
                    return (
                      <label
                        key={item.id}
                        className={`flex cursor-pointer items-start gap-3 rounded border p-3.5 text-sm transition-colors ${
                          checked
                            ? 'border-[#164235] bg-[#edf6f2] text-[#141a17]'
                            : 'border-[#d4ddd6] bg-white text-[#3c4a42] hover:bg-[#f6f7f4]'
                        }`}
                      >
                        <input
                          id={`safety-${item.id}`}
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const isChecked = e.target.checked
                            onUpdateDraft((prev) => ({
                              ...prev,
                              checkedSafetyIds: isChecked
                                ? [...prev.checkedSafetyIds, item.id]
                                : prev.checkedSafetyIds.filter((x) => x !== item.id),
                            }))
                          }}
                          className="mt-0.5 h-5 w-5 shrink-0 accent-[#164235]"
                        />
                        <span>{item.text}</span>
                      </label>
                    )
                  })}

                  {/* Extra Mandatory Solo Hiker Confirmation */}
                  {draft.partySize === 1 && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded border p-3.5 text-sm ${
                        draft.soloConfirmed
                          ? 'border-[#164235] bg-[#edf6f2] text-[#141a17]'
                          : 'border-[#e08b4f] bg-[#fef3eb] text-[#9a3c09]'
                      }`}
                    >
                      <input
                        id="safety-solo-confirm"
                        type="checkbox"
                        checked={draft.soloConfirmed}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({ ...prev, soloConfirmed: e.target.checked }))
                        }
                        className="mt-0.5 h-5 w-5 shrink-0 accent-[#164235]"
                      />
                      <span>
                        <strong>【獨攀必填】</strong>
                        我已備妥離線地形圖（如魯地圖）與通訊備案（衛星通訊或定點報平安計畫），並已與留守人約定失聯通報流程。
                      </span>
                    </label>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* STEP 5: GOV.UK Check Your Answers */}
          {draft.currentStep === 5 && (
            <section className="space-y-5 rounded-lg border border-[#d4ddd6] bg-white p-5 sm:p-6">
              <div>
                <h1 className="text-xl font-bold text-[#141a17] sm:text-2xl">
                  送出前最後核對（Check Your Answers）
                </h1>
                <p className="mt-1 text-sm text-[#3c4a42]">
                  按下送出後，系統將直接完成跨機關派單，<strong>無需中途跳出收 Email 驗證碼</strong>（已前置驗證聯絡窗口：{userContact}）。
                </p>
              </div>

              {/* Dispatch Agencies Summary Strip */}
              <div className="rounded border border-[#b3dec7] bg-[#edf6f2] p-4">
                <p className="text-sm font-bold text-[#141a17]">
                  {route.noPermitRequired
                    ? '本路線免辦官方證件，系統將為您建立「安全留守與平安下山回報計畫」：'
                    : `本次將一次代送以下 ${route.permits.length} 項法定申請：`}
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-[#145337]">
                  {route.noPermitRequired ? (
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>自動同步行程予留守人並啟用下山逾時安全提醒（無需審查等待）</span>
                    </li>
                  ) : (
                    route.permits.map((p) => (
                      <li key={p.id} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          {p.title}（{p.agency}）
                        </span>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              {/* Structured Receipt Blocks with Independent "修改" Buttons */}
              <div className="divide-y divide-[#d4ddd6] rounded-lg border border-[#d4ddd6]">
                {/* Block 1 */}
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#141a17]">1. 路線、日期與人數</h2>
                    <button
                      type="button"
                      onClick={() => onJumpStepForEdit(1)}
                      className="min-h-[38px] rounded px-2.5 text-sm font-semibold text-[#164235] underline hover:bg-[#edf6f2]"
                    >
                      修改
                    </button>
                  </div>
                  <dl className="mt-2 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="inline text-[#56665d]">路線：</dt>
                      <dd className="inline font-semibold text-[#141a17]">{route.name}</dd>
                    </div>
                    <div>
                      <dt className="inline text-[#56665d]">日期：</dt>
                      <dd className="tabular-nums inline font-semibold text-[#141a17]">
                        {formatShortDate(draft.startDate)}
                        {draft.daysPlan.length > 1 ? ` — ${formatShortDate(draft.endDate)}` : '（單攻）'}
                      </dd>
                    </div>
                    <div>
                      <dt className="inline text-[#56665d]">隊伍人數：</dt>
                      <dd className="tabular-nums inline font-semibold text-[#141a17]">
                        共 {draft.partySize} 人{draft.partySize === 1 ? '（獨攀）' : ''}
                      </dd>
                    </div>
                    {draft.secondChoiceDate && (
                      <div>
                        <dt className="inline text-[#56665d]">抽籤第二志願：</dt>
                        <dd className="tabular-nums inline font-semibold text-[#141a17]">
                          {formatShortDate(draft.secondChoiceDate)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Block 2 */}
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#141a17]">2. 每日行程與宿營點</h2>
                    <button
                      type="button"
                      onClick={() => onJumpStepForEdit(2)}
                      className="min-h-[38px] rounded px-2.5 text-sm font-semibold text-[#164235] underline hover:bg-[#edf6f2]"
                    >
                      修改
                    </button>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#3c4a42]">
                    {draft.daysPlan.map((d) => (
                      <li key={d.day}>
                        <strong className="text-[#141a17]">第 {d.day} 天：</strong>
                        {d.overnightCamp}（{d.estimatedHours}）
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Block 3 */}
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#141a17]">
                      3. 隊伍名冊（{draft.members.length} 人已驗證）
                    </h2>
                    <button
                      type="button"
                      onClick={() => onJumpStepForEdit(3)}
                      className="min-h-[38px] rounded px-2.5 text-sm font-semibold text-[#164235] underline hover:bg-[#edf6f2]"
                    >
                      修改
                    </button>
                  </div>
                  <ul className="mt-2 divide-y divide-[#edf1ee] text-sm">
                    {draft.members.map((m) => (
                      <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                        <span className="font-semibold text-[#141a17]">
                          {m.name}
                          {m.isLeader ? '（領隊）' : ''}
                          {m.nationalityType === 'FOREIGN' ? `・${m.country}` : ''}
                        </span>
                        <span className="tabular-nums text-xs text-[#56665d]">
                          {maskCredential(m)}・緊急聯絡：{m.emergencyName}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Block 4 */}
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#141a17]">4. 留守人與安全檢核</h2>
                    <button
                      type="button"
                      onClick={() => onJumpStepForEdit(4)}
                      className="min-h-[38px] rounded px-2.5 text-sm font-semibold text-[#164235] underline hover:bg-[#edf6f2]"
                    >
                      修改
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-[#141a17]">
                    留守人：<strong>{draft.watcher.name}</strong>（
                    <span className="tabular-nums">{draft.watcher.phone}</span>）
                    {draft.autoNotifyWatcher ? '・核准後自動發送行程摘要' : ''}
                  </p>
                  <p className="tabular-nums mt-1 text-xs text-[#3c4a42]">
                    最晚平安下山回報時間：{formatShortDate(draft.endDate)} {draft.latestReturnTime}｜行前安全檢核已全數確認
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Desktop Action Footer */}
          <div className="hidden items-center justify-between gap-3 pt-2 lg:flex">
            {draft.currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded border border-[#93a499] bg-white px-5 text-sm font-semibold text-[#141a17] hover:bg-[#edf1ee]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{returnToSummary ? '返回總覽核對頁' : '上一步'}</span>
              </button>
            ) : (
              <div />
            )}

            {draft.currentStep < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[50px] items-center gap-2 rounded bg-[#164235] px-7 text-base font-semibold text-white hover:bg-[#1e5645]"
              >
                <span>
                  {returnToSummary
                    ? '儲存修改並返回總覽頁'
                    : `下一步：${nextStepShort}`}
                </span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleFinalSubmit}
                className="inline-flex min-h-[52px] items-center gap-2 rounded bg-[#164235] px-8 text-base font-semibold text-white hover:bg-[#1e5645] disabled:opacity-60"
              >
                <Send className="h-5 w-5" aria-hidden="true" />
                <span>{isSubmitting ? '正在跨機關派送申請…' : '送出整合申請'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop Right Summary Rail (35%) */}
        <aside className="hidden space-y-4 lg:col-span-4 lg:block">
          <div className="sticky top-6 rounded-lg border border-[#d4ddd6] bg-white">
            <div className="topo-band rounded-t-lg px-4 py-3.5 text-white">
              <p className="text-base font-bold">{route.name}</p>
              <p className="tabular-nums mt-0.5 text-xs text-[#d8ebe3]">
                {formatShortDate(draft.startDate)}
                {draft.daysPlan.length > 1 ? ` — ${formatShortDate(draft.endDate)}` : '（單日往返）'}
                ・{draft.partySize} 人
              </p>
            </div>
            <div className="divide-y divide-[#edf1ee] px-4 py-3 text-xs">
              <div className="space-y-1.5 pb-3">
                <p className="font-bold text-[#141a17]">
                  {route.noPermitRequired ? '證件狀態' : '自動對應證件清單'}
                </p>
                {route.noPermitRequired ? (
                  <p className="text-[#145337]">免入園／免入山（安全留守計畫）</p>
                ) : (
                  route.permits.map((p) => (
                    <div key={p.id} className="flex items-center gap-2 text-[#3c4a42]">
                      {p.type === 'national-park' && <Trees className="h-3.5 w-3.5 text-[#164235]" />}
                      {p.type === 'forestry-hut' && <Tent className="h-3.5 w-3.5 text-[#1b5482]" />}
                      {p.type === 'police-entry' && <Shield className="h-3.5 w-3.5 text-[#3c4a42]" />}
                      {p.type === 'nature-reserve' && <Leaf className="h-3.5 w-3.5 text-[#166544]" />}
                      <span>{p.title.split('（')[0]}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="py-3">
                <p className="font-bold text-[#141a17]">目前名冊進度</p>
                <p className="tabular-nums mt-1 text-[#3c4a42]">
                  已備妥 {completeCount} / {draft.partySize} 人
                  {pendingInviteMember ? '（含 1 位待自助填報）' : ''}
                </p>
              </div>

              <div className="pt-3 text-[#56665d]">
                <p className="flex items-center gap-1.5 font-medium text-[#145337]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  本機草稿即時同步，重整不遺失
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#d4ddd6] bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(20,26,23,0.08)] lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-2.5">
          {draft.currentStep > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              className="min-h-[48px] rounded border border-[#93a499] bg-white px-4 text-sm font-semibold text-[#141a17]"
            >
              {returnToSummary ? '回總覽' : '上一步'}
            </button>
          )}
          {draft.currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded bg-[#164235] px-5 text-base font-semibold text-white"
            >
              <span>
                {returnToSummary
                  ? '儲存並回總覽頁'
                  : `下一步：${nextStepShort}`}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleFinalSubmit}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded bg-[#164235] px-5 text-base font-semibold text-white disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? '派送申請中…' : '送出整合申請'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Saved Members Picker Drawer */}
      {showSavedPicker && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-[#141a17]/60 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saved-picker-title"
        >
          <div className="animate-step flex max-h-[82vh] w-full max-w-lg flex-col rounded-t-xl border border-[#d4ddd6] bg-white sm:rounded-lg">
            <div className="flex items-center justify-between border-b border-[#d4ddd6] px-5 py-4">
              <div>
                <h2 id="saved-picker-title" className="text-lg font-bold text-[#141a17]">
                  從常用隊員庫一鍵帶入
                </h2>
                <p className="text-xs text-[#56665d]">
                  永久保存常用隊友資料，不受警政署 7 日紀錄限制
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSavedPicker(false)}
                className="flex h-11 w-11 items-center justify-center rounded hover:bg-[#edf1ee]"
                aria-label="關閉視窗"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="divide-y divide-[#d4ddd6] overflow-y-auto px-5">
              {savedMembers.map((sm) => {
                const alreadyAdded = draft.members.some((m) => m.id === sm.id)
                return (
                  <div key={sm.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div>
                      <p className="text-sm font-bold text-[#141a17]">
                        {sm.name}
                        {sm.nationalityType === 'FOREIGN' && (
                          <span className="ml-1.5 rounded bg-[#edf5fc] px-1.5 py-0.5 text-xs text-[#164a73]">
                            {sm.country}
                          </span>
                        )}
                      </p>
                      <p className="tabular-nums text-xs text-[#56665d]">
                        {maskCredential(sm)}・緊急聯絡：{sm.emergencyName}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handleAddSavedMember(sm)}
                      className={`min-h-[42px] shrink-0 rounded border px-3.5 text-xs font-semibold ${
                        alreadyAdded
                          ? 'border-[#d4ddd6] bg-[#f6f7f4] text-[#56665d]'
                          : 'border-[#164235] bg-[#164235] text-white hover:bg-[#1e5645]'
                      }`}
                    >
                      {alreadyAdded ? '已在名冊中' : '加入隊伍'}
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="border-t border-[#d4ddd6] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setShowSavedPicker(false)}
                className="min-h-[46px] w-full rounded bg-[#164235] text-sm font-semibold text-white hover:bg-[#1e5645]"
              >
                完成帶入
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
