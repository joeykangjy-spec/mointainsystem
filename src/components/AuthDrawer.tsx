import { useState } from 'react'
import { ShieldCheck, Smartphone, X } from 'lucide-react'

interface AuthDrawerProps {
  open: boolean
  routeName: string
  onClose: () => void
  onAuthenticated: (contact: string, userName: string) => void
}

export function AuthDrawer({ open, routeName, onClose, onAuthenticated }: AuthDrawerProps) {
  const [contact, setContact] = useState('0912345678')
  const [codeSent, setCodeSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')

  if (!open) return null

  const handleSendCode = () => {
    if (!contact.trim()) {
      setError('請輸入手機門號或電子信箱。')
      return
    }
    setError('')
    setCodeSent(true)
  }

  const handleVerify = () => {
    if (otp.trim().length !== 6) {
      setError('請輸入 6 位數驗證碼（示範碼：482910）。')
      return
    }
    setError('')
    onAuthenticated(contact.trim(), '陳冠宇')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#141a17]/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-drawer-title"
    >
      <div className="animate-step w-full max-w-md rounded-t-xl border border-[#d4ddd6] bg-white shadow-xl sm:rounded-lg">
        <div className="flex items-start justify-between border-b border-[#d4ddd6] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#164235]" aria-hidden="true" />
            <h2 id="auth-drawer-title" className="text-lg font-bold text-[#141a17]">
              開始申請前先驗證聯絡方式
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded text-[#3c4a42] hover:bg-[#edf1ee]"
            aria-label="關閉驗證視窗"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          <p className="text-sm text-[#3c4a42]">
            準備申請 <strong className="text-[#141a17]">{routeName}</strong>。先完成一次聯絡驗證，系統就會自動保存您的草稿、載入常用隊員庫，且送出表單時不必中途跳出收驗證信。
          </p>

          <div>
            <label htmlFor="auth-contact-input" className="mb-1.5 block text-sm font-semibold text-[#141a17]">
              行動電話或電子信箱
            </label>
            <div className="flex gap-2">
              <input
                id="auth-contact-input"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="例如 0912345678 或 email"
                className="min-h-[44px] flex-1 rounded border border-[#93a499] bg-white px-3 text-base text-[#141a17]"
              />
              <button
                type="button"
                onClick={handleSendCode}
                className="min-h-[44px] shrink-0 rounded border border-[#164235] bg-[#edf6f2] px-3.5 text-sm font-semibold text-[#164235] hover:bg-[#d8ebe3]"
              >
                {codeSent ? '重新寄送' : '寄驗證碼'}
              </button>
            </div>
          </div>

          {codeSent && (
            <div className="space-y-2 rounded border border-[#b7d4ec] bg-[#edf5fc] p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs text-[#164a73]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  已寄出 6 位數驗證碼（示範碼：482910）
                </span>
                <button
                  type="button"
                  onClick={() => setOtp('482910')}
                  className="font-semibold underline hover:text-[#0f3026]"
                >
                  一鍵填入
                </button>
              </div>
              <label htmlFor="auth-otp-input" className="block text-sm font-semibold text-[#141a17]">
                輸入 6 位數驗證碼
              </label>
              <input
                id="auth-otp-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="6 位數字"
                className="tabular-nums min-h-[44px] w-full rounded border border-[#93a499] bg-white px-3 text-lg font-semibold tracking-widest text-[#141a17]"
              />
            </div>
          )}

          {error && (
            <p className="rounded border border-[#f4b8b8] bg-[#fef2f2] px-3 py-2 text-sm font-medium text-[#b42318]">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            {codeSent ? (
              <button
                type="button"
                onClick={handleVerify}
                className="min-h-[48px] w-full rounded bg-[#164235] px-4 text-base font-semibold text-white hover:bg-[#1e5645]"
              >
                驗證並繼續申請
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onAuthenticated('0912345678', '陳冠宇')}
                className="min-h-[48px] w-full rounded bg-[#164235] px-4 text-base font-semibold text-white hover:bg-[#1e5645]"
              >
                快速載入示範主揪帳號（陳冠宇）
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] w-full rounded border border-[#d4ddd6] bg-white px-4 text-sm font-medium text-[#3c4a42] hover:bg-[#edf1ee]"
            >
              取消返回日曆
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
