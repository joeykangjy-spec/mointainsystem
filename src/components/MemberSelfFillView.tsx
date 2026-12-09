import { useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Globe,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import type { ApplicationDraft, HikerMember, RouteInfo, ValidationIssue } from '../types'
import { formatShortDate, validateSingleMember } from '../utils/validation'

interface MemberSelfFillViewProps {
  draft: ApplicationDraft
  route: RouteInfo
  member: HikerMember
  onSubmitMember: (updated: HikerMember) => void
  onBackToLeader: () => void
}

const COUNTRIES = ['日本 Japan', '美國 United States', '香港 Hong Kong', '新加坡 Singapore', '加拿大 Canada', '德國 Germany', '其他外籍']

export function MemberSelfFillView({
  draft,
  route,
  member,
  onSubmitMember,
  onBackToLeader,
}: MemberSelfFillViewProps) {
  const leader = draft.members.find((m) => m.isLeader)
  const [form, setForm] = useState<HikerMember>({
    ...member,
    name: member.status === 'pending-invite' ? '黃柏翰' : member.name,
    nationalityType: member.nationalityType || 'TW',
    nationalId: member.nationalId || '',
    passportNumber: member.passportNumber || '',
    country: member.country || '台灣',
    birthDate: member.birthDate || '1991-08-19',
    phone: member.phone || '',
    address: member.address || '',
    emergencyName: member.emergencyName || '',
    emergencyPhone: member.emergencyPhone || '',
    status: 'complete',
  })

  const [issues, setIssues] = useState<ValidationIssue[]>([])
  const [submitted, setSubmitted] = useState(false)

  const handleQuickDemoFill = () => {
    setForm((prev) => ({
      ...prev,
      name: prev.nationalityType === 'FOREIGN' ? 'Emily Watson' : '黃柏翰',
      nationalId: prev.nationalityType === 'TW' ? 'H123456786' : '',
      passportNumber: prev.nationalityType === 'FOREIGN' ? 'US9023418' : '',
      country: prev.nationalityType === 'FOREIGN' ? '美國 United States' : '台灣',
      birthDate: '1991-08-19',
      phone: '0966234567',
      address: '桃園市中壢區中央西路一段 66 號',
      emergencyName: '黃秀英',
      emergencyPhone: '0911777888',
    }))
    setIssues([])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const checkMember: HikerMember = { ...form, status: 'complete' }
    const otherMembers = draft.members.filter((m) => m.id !== member.id)
    const found = validateSingleMember(checkMember, [...otherMembers, checkMember], '您的資料')
    if (found.length > 0) {
      setIssues(found)
      const firstEl = document.getElementById(found[0].fieldId)
      firstEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      firstEl?.focus()
      return
    }
    setIssues([])
    onSubmitMember(checkMember)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl space-y-5 py-6">
        <div className="rounded-lg border border-[#b3dec7] bg-white p-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#166544]" aria-hidden="true" />
          <h1 className="mt-3 text-2xl font-bold text-[#141a17]">
            您的登山資料已安全送交主揪
          </h1>
          <p className="mt-2 text-sm text-[#3c4a42]">
            主揪（{leader?.name || '領隊'}）的「{route.name}」申請名冊已即時更新為「已填妥」，送出核准後您將收到行程通行卡通知。
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onBackToLeader}
              className="min-h-[48px] rounded bg-[#164235] px-6 text-base font-semibold text-white hover:bg-[#1e5645]"
            >
              切回主揪端查看名冊回流
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 pb-12">
      {/* Prototype Perspective Switch Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#b7d4ec] bg-[#edf5fc] px-4 py-2.5 text-xs text-[#164a73]">
        <span className="font-semibold">
          目前為「隊員從 LINE 連結開啟」免登入自助填報視角
        </span>
        <button
          type="button"
          onClick={onBackToLeader}
          className="inline-flex items-center gap-1 font-bold underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          返回主揪填寫頁
        </button>
      </div>

      {/* Trip Invitation Header */}
      <section className="topo-band rounded-lg p-5 text-white">
        <div className="flex items-center gap-2 text-sm font-medium text-[#d8ebe3]">
          <UserCheck className="h-4 w-4" aria-hidden="true" />
          <span>{leader?.name || '主揪'} 邀請您自助填寫入山個資</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{route.name}</h1>
        <div className="tabular-nums mt-2 flex flex-wrap items-center gap-3 text-sm text-[#d8ebe3]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            {formatShortDate(draft.startDate)}
            {route.defaultDays > 1 ? ` — ${formatShortDate(draft.endDate)}` : '（當日單攻）'}
          </span>
          <span>共 {draft.partySize} 人成團</span>
        </div>
      </section>

      {/* Error Summary */}
      {issues.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border-2 border-[#b42318] bg-[#fef2f2] p-4 text-sm text-[#991b1b]"
        >
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>請修正以下 {issues.length} 項欄位後再送出</span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {issues.map((issue) => (
              <li key={issue.fieldId + issue.message}>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(issue.fieldId)
                    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                    el?.focus()
                  }}
                  className="text-left font-semibold underline"
                >
                  {issue.label}：{issue.message}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Self-Fill Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-lg border border-[#d4ddd6] bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4ddd6] pb-3">
          <h2 className="text-lg font-bold text-[#141a17]">您的法定申報資料</h2>
          <button
            type="button"
            onClick={handleQuickDemoFill}
            className="min-h-[40px] rounded border border-[#164235] bg-[#edf6f2] px-3 text-xs font-semibold text-[#164235] hover:bg-[#d8ebe3]"
          >
            一鍵填入示範隊員資料
          </button>
        </div>

        {/* Nationality Switcher */}
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-[#141a17]">證件類型</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'TW', label: '本國籍（身分證字號）' },
                { value: 'FOREIGN', label: '外籍人士（護照號碼）' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    nationalityType: opt.value,
                    country: opt.value === 'TW' ? '台灣' : prev.country === '台灣' ? '日本 Japan' : prev.country,
                  }))
                }
                aria-pressed={form.nationalityType === opt.value}
                className={`min-h-[44px] rounded border px-3 text-sm font-semibold ${
                  form.nationalityType === opt.value
                    ? 'border-[#164235] bg-[#edf6f2] text-[#164235]'
                    : 'border-[#d4ddd6] bg-white text-[#3c4a42] hover:bg-[#f6f7f4]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor={`member-${member.id}-name`} className="mb-1 block text-sm font-semibold text-[#141a17]">
              {form.nationalityType === 'FOREIGN' ? '護照英文姓名 Full Name' : '真實姓名'}
            </label>
            <input
              id={`member-${member.id}-name`}
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
            />
          </div>

          {form.nationalityType === 'TW' ? (
            <div>
              <label htmlFor={`member-${member.id}-id`} className="mb-1 block text-sm font-semibold text-[#141a17]">
                身分證字號
              </label>
              <input
                id={`member-${member.id}-id`}
                type="text"
                value={form.nationalId}
                onChange={(e) => setForm({ ...form, nationalId: e.target.value.toUpperCase() })}
                placeholder="例：H123456786"
                className="tabular-nums min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base uppercase"
              />
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor={`member-${member.id}-country`}
                  className="mb-1 flex items-center gap-1 text-sm font-semibold text-[#141a17]"
                >
                  <Globe className="h-4 w-4 text-[#56665d]" aria-hidden="true" />
                  <span>國籍 Nationality</span>
                </label>
                <select
                  id={`member-${member.id}-country`}
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="min-h-[46px] w-full rounded border border-[#93a499] bg-white px-3 text-base"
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
                  className="mb-1 block text-sm font-semibold text-[#141a17]"
                >
                  護照號碼 Passport No.
                </label>
                <input
                  id={`member-${member.id}-passport`}
                  type="text"
                  value={form.passportNumber}
                  onChange={(e) =>
                    setForm({ ...form, passportNumber: e.target.value.toUpperCase() })
                  }
                  placeholder="6–12 碼英數字"
                  className="tabular-nums min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base uppercase"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor={`member-${member.id}-birth`} className="mb-1 block text-sm font-semibold text-[#141a17]">
              出生年月日
            </label>
            <input
              id={`member-${member.id}-birth`}
              type="date"
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              className="tabular-nums min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
            />
          </div>

          <div>
            <label htmlFor={`member-${member.id}-phone`} className="mb-1 block text-sm font-semibold text-[#141a17]">
              本人行動電話
            </label>
            <input
              id={`member-${member.id}-phone`}
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="09xxxxxxxx"
              className="tabular-nums min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor={`member-${member.id}-address`} className="mb-1 block text-sm font-semibold text-[#141a17]">
              通訊地址（外籍可填在台住宿地址）
            </label>
            <input
              id={`member-${member.id}-address`}
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-[#d4ddd6] pt-4">
          <div>
            <h3 className="text-base font-bold text-[#141a17]">山下緊急聯絡人</h3>
            <p className="text-xs text-[#3c4a42]">
              請填寫<strong>未參與本次登山</strong>之家人或親友，不可填寫領隊或同隊隊員。
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`member-${member.id}-em-name`} className="mb-1 block text-sm font-semibold text-[#141a17]">
                緊急聯絡人姓名
              </label>
              <input
                id={`member-${member.id}-em-name`}
                type="text"
                value={form.emergencyName}
                onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
                className="min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
              />
            </div>
            <div>
              <label htmlFor={`member-${member.id}-em-phone`} className="mb-1 block text-sm font-semibold text-[#141a17]">
                緊急聯絡人電話
              </label>
              <input
                id={`member-${member.id}-em-phone`}
                type="tel"
                value={form.emergencyPhone}
                onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                placeholder="09xxxxxxxx"
                className="tabular-nums min-h-[46px] w-full rounded border border-[#93a499] px-3 text-base"
              />
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded bg-[#f6f7f4] p-3 text-xs text-[#56665d]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#164235]" aria-hidden="true" />
          <span>
            您的個資將加密直傳至本次申請案件，主揪端名冊列表將自動遮罩身分證／護照中間碼，不需再將證件明碼貼在 LINE 群組。
          </span>
        </div>

        <button
          type="submit"
          className="min-h-[50px] w-full rounded bg-[#164235] px-6 text-base font-semibold text-white hover:bg-[#1e5645]"
        >
          送出我的資料給主揪
        </button>
      </form>
    </div>
  )
}
