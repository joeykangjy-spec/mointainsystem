import { useState } from 'react'
import { Globe, Plus, ShieldCheck, Trash2, UserPlus, Users, X } from 'lucide-react'
import type { HikerMember, WatcherContact } from '../types'
import { maskCredential } from '../utils/validation'

interface ContactsVaultViewProps {
  members: HikerMember[]
  watchers: WatcherContact[]
  onAddMember: (member: HikerMember) => void
  onDeleteMember: (memberId: string) => void
  onAddWatcher: (watcher: WatcherContact) => void
  onDeleteWatcher: (watcherId: string) => void
}

export function ContactsVaultView({
  members,
  watchers,
  onAddMember,
  onDeleteMember,
  onAddWatcher,
  onDeleteWatcher,
}: ContactsVaultViewProps) {
  const [showAddMember, setShowAddMember] = useState(false)
  const [showAddWatcher, setShowAddWatcher] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const [newMember, setNewMember] = useState<Omit<HikerMember, 'id' | 'isLeader' | 'status'>>({
    name: '',
    nationalityType: 'TW',
    nationalId: '',
    passportNumber: '',
    country: '台灣',
    birthDate: '1990-01-15',
    phone: '',
    address: '',
    emergencyName: '',
    emergencyPhone: '',
  })

  const [newWatcher, setNewWatcher] = useState<Omit<WatcherContact, 'id'>>({
    name: '',
    relation: '家人／留守人',
    phone: '',
    email: '',
  })

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMember.name.trim()) return
    onAddMember({
      ...newMember,
      id: `mem-vault-${Date.now()}`,
      isLeader: false,
      status: 'complete',
    })
    setShowAddMember(false)
    setNewMember({
      name: '',
      nationalityType: 'TW',
      nationalId: '',
      passportNumber: '',
      country: '台灣',
      birthDate: '1990-01-15',
      phone: '',
      address: '',
      emergencyName: '',
      emergencyPhone: '',
    })
  }

  const handleSaveWatcher = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newWatcher.name.trim() || !newWatcher.phone.trim()) return
    onAddWatcher({
      ...newWatcher,
      id: `watch-vault-${Date.now()}`,
    })
    setShowAddWatcher(false)
    setNewWatcher({ name: '', relation: '家人／留守人', phone: '', email: '' })
  }

  return (
    <div className="space-y-6 pb-10">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#141a17] sm:text-3xl">
          常用隊員與留守人資料庫
        </h1>
        <p className="max-w-[68ch] text-sm text-[#3c4a42]">
          打破現行系統僅保留近 7 日資料的限制。在此維護常用爬山夥伴（支援本國身分證與外籍護照）與留守窗口，未來開團 10 秒即可帶入全隊名冊。
        </p>
      </header>

      {/* Team Members Section */}
      <section className="rounded-lg border border-[#d4ddd6] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4ddd6] px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#164235]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#141a17]">
              常用隊員名單（{members.length} 人）
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAddMember(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded bg-[#164235] px-4 text-sm font-semibold text-white hover:bg-[#1e5645]"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>新增常用隊員</span>
          </button>
        </div>

        <ul className="divide-y divide-[#d4ddd6]">
          {members.map((m) => (
            <li
              key={m.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-bold text-[#141a17]">{m.name}</span>
                  {m.isLeader && (
                    <span className="rounded bg-[#164235] px-2 py-0.5 text-xs font-semibold text-white">
                      預設領隊
                    </span>
                  )}
                  {m.nationalityType === 'FOREIGN' && (
                    <span className="inline-flex items-center gap-1 rounded bg-[#edf5fc] px-2 py-0.5 text-xs font-semibold text-[#164a73]">
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      {m.country}
                    </span>
                  )}
                </div>
                <p className="tabular-nums text-xs text-[#3c4a42]">
                  {maskCredential(m)}｜生日：{m.birthDate}｜電話：{m.phone}
                </p>
                <p className="tabular-nums text-xs text-[#56665d]">
                  緊急聯絡人：{m.emergencyName}（{m.emergencyPhone}）
                </p>
              </div>

              {!m.isLeader && (
                <div className="flex items-center gap-2">
                  {confirmDeleteId === m.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteMember(m.id)
                          setConfirmDeleteId(null)
                        }}
                        className="min-h-[38px] rounded bg-[#b42318] px-3 text-xs font-semibold text-white"
                      >
                        確認刪除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[38px] rounded border border-[#d4ddd6] px-3 text-xs font-semibold text-[#3c4a42]"
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(m.id)}
                      className="flex h-10 w-10 items-center justify-center rounded border border-[#d4ddd6] text-[#56665d] hover:bg-[#fef2f2] hover:text-[#b42318]"
                      aria-label={`刪除隊員 ${m.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Watchers Section */}
      <section className="rounded-lg border border-[#d4ddd6] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4ddd6] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#164235]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#141a17]">
              常用山下留守人（{watchers.length} 位）
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAddWatcher(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded border border-[#164235] bg-[#edf6f2] px-4 text-sm font-semibold text-[#164235] hover:bg-[#d8ebe3]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>新增留守人</span>
          </button>
        </div>

        <ul className="divide-y divide-[#d4ddd6]">
          {watchers.map((w) => (
            <li
              key={w.id}
              className="flex items-center justify-between gap-3 px-5 py-4"
            >
              <div>
                <p className="text-base font-bold text-[#141a17]">
                  {w.name}
                  <span className="ml-2 text-xs font-medium text-[#56665d]">{w.relation}</span>
                </p>
                <p className="tabular-nums text-xs text-[#3c4a42]">
                  {w.phone}｜{w.email}
                </p>
              </div>
              {watchers.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteWatcher(w.id)}
                  className="flex h-10 w-10 items-center justify-center rounded border border-[#d4ddd6] text-[#56665d] hover:bg-[#fef2f2] hover:text-[#b42318]"
                  aria-label={`刪除留守人 ${w.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Add Member Modal */}
      {showAddMember && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#141a17]/55 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vault-add-member-title"
        >
          <form
            onSubmit={handleSaveMember}
            className="animate-step max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-xl border border-[#d4ddd6] bg-white sm:rounded-lg"
          >
            <div className="flex items-center justify-between border-b border-[#d4ddd6] px-5 py-4">
              <h2 id="vault-add-member-title" className="text-lg font-bold text-[#141a17]">
                新增常用隊員
              </h2>
              <button
                type="button"
                onClick={() => setShowAddMember(false)}
                className="flex h-10 w-10 items-center justify-center rounded hover:bg-[#edf1ee]"
                aria-label="關閉視窗"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3.5 px-5 py-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setNewMember({ ...newMember, nationalityType: 'TW', country: '台灣' })
                  }
                  className={`min-h-[42px] rounded border text-sm font-semibold ${
                    newMember.nationalityType === 'TW'
                      ? 'border-[#164235] bg-[#edf6f2] text-[#164235]'
                      : 'border-[#d4ddd6] text-[#3c4a42]'
                  }`}
                >
                  本國籍（身分證）
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNewMember({ ...newMember, nationalityType: 'FOREIGN', country: '日本 Japan' })
                  }
                  className={`min-h-[42px] rounded border text-sm font-semibold ${
                    newMember.nationalityType === 'FOREIGN'
                      ? 'border-[#164235] bg-[#edf6f2] text-[#164235]'
                      : 'border-[#d4ddd6] text-[#3c4a42]'
                  }`}
                >
                  外籍人士（護照）
                </button>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#141a17]">姓名</label>
                <input
                  required
                  type="text"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                />
              </div>
              {newMember.nationalityType === 'TW' ? (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#141a17]">身分證字號</label>
                  <input
                    required
                    type="text"
                    value={newMember.nationalId}
                    onChange={(e) =>
                      setNewMember({ ...newMember, nationalId: e.target.value.toUpperCase() })
                    }
                    placeholder="例如 A123456789"
                    className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm uppercase"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#141a17]">國籍</label>
                    <input
                      required
                      type="text"
                      value={newMember.country}
                      onChange={(e) => setNewMember({ ...newMember, country: e.target.value })}
                      className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#141a17]">護照號碼</label>
                    <input
                      required
                      type="text"
                      value={newMember.passportNumber}
                      onChange={(e) =>
                        setNewMember({ ...newMember, passportNumber: e.target.value.toUpperCase() })
                      }
                      className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm uppercase"
                    />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#141a17]">出生年月日</label>
                  <input
                    required
                    type="date"
                    value={newMember.birthDate}
                    onChange={(e) => setNewMember({ ...newMember, birthDate: e.target.value })}
                    className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#141a17]">行動電話</label>
                  <input
                    required
                    type="tel"
                    value={newMember.phone}
                    onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                    className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#141a17]">通訊地址</label>
                <input
                  required
                  type="text"
                  value={newMember.address}
                  onChange={(e) => setNewMember({ ...newMember, address: e.target.value })}
                  className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#141a17]">緊急聯絡人姓名</label>
                  <input
                    required
                    type="text"
                    value={newMember.emergencyName}
                    onChange={(e) => setNewMember({ ...newMember, emergencyName: e.target.value })}
                    className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#141a17]">緊急聯絡人電話</label>
                  <input
                    required
                    type="tel"
                    value={newMember.emergencyPhone}
                    onChange={(e) => setNewMember({ ...newMember, emergencyPhone: e.target.value })}
                    className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                  />
                </div>
              </div>
            </div>
            <div className="border-t border-[#d4ddd6] px-5 py-3.5">
              <button
                type="submit"
                className="min-h-[46px] w-full rounded bg-[#164235] text-sm font-semibold text-white hover:bg-[#1e5645]"
              >
                儲存至常用隊員庫
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Watcher Modal */}
      {showAddWatcher && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#141a17]/55 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vault-add-watcher-title"
        >
          <form
            onSubmit={handleSaveWatcher}
            className="animate-step w-full max-w-md rounded-t-xl border border-[#d4ddd6] bg-white sm:rounded-lg"
          >
            <div className="flex items-center justify-between border-b border-[#d4ddd6] px-5 py-4">
              <h2 id="vault-add-watcher-title" className="text-lg font-bold text-[#141a17]">
                新增常用留守人
              </h2>
              <button
                type="button"
                onClick={() => setShowAddWatcher(false)}
                className="flex h-10 w-10 items-center justify-center rounded hover:bg-[#edf1ee]"
                aria-label="關閉視窗"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3.5 px-5 py-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#141a17]">留守人姓名</label>
                <input
                  required
                  type="text"
                  value={newWatcher.name}
                  onChange={(e) => setNewWatcher({ ...newWatcher, name: e.target.value })}
                  className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#141a17]">關係說明</label>
                <input
                  type="text"
                  value={newWatcher.relation}
                  onChange={(e) => setNewWatcher({ ...newWatcher, relation: e.target.value })}
                  className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#141a17]">行動電話</label>
                <input
                  required
                  type="tel"
                  value={newWatcher.phone}
                  onChange={(e) => setNewWatcher({ ...newWatcher, phone: e.target.value })}
                  className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#141a17]">電子信箱</label>
                <input
                  type="email"
                  value={newWatcher.email}
                  onChange={(e) => setNewWatcher({ ...newWatcher, email: e.target.value })}
                  className="min-h-[44px] w-full rounded border border-[#93a499] px-3 text-sm"
                />
              </div>
            </div>
            <div className="border-t border-[#d4ddd6] px-5 py-3.5">
              <button
                type="submit"
                className="min-h-[46px] w-full rounded bg-[#164235] text-sm font-semibold text-white hover:bg-[#1e5645]"
              >
                儲存留守人
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
