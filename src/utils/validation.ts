import type { ApplicationDraft, HikerMember, ValidationIssue } from '../types'

const TW_ID_LETTER_MAP: Record<string, number> = {
  A: 10, B: 11, C: 12, D: 13, E: 14, F: 15, G: 16, H: 17, I: 34,
  J: 18, K: 19, L: 20, M: 21, N: 22, O: 35, P: 23, Q: 24, R: 25,
  S: 26, T: 27, U: 28, V: 29, W: 32, X: 30, Y: 31, Z: 33,
}

export function isValidTaiwanId(raw: string): boolean {
  const id = raw.trim().toUpperCase()
  if (!/^[A-Z][1289]\d{8}$/.test(id)) return false
  const letterVal = TW_ID_LETTER_MAP[id[0]]
  if (!letterVal) return false
  const n1 = Math.floor(letterVal / 10)
  const n2 = letterVal % 10
  const digits = [n1, n2, ...id.slice(1).split('').map(Number)]
  const weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1]
  const sum = digits.reduce((acc, d, idx) => acc + d * weights[idx], 0)
  return sum % 10 === 0
}

export function isValidPassport(raw: string): boolean {
  const p = raw.trim().toUpperCase()
  return /^[A-Z0-9]{6,12}$/.test(p)
}

export function isValidTaiwanPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s-]/g, '')
  return /^09\d{8}$/.test(cleaned) || /^\+\d{8,15}$/.test(cleaned)
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s-]/g, '').trim()
}

export function maskCredential(member: HikerMember): string {
  if (member.nationalityType === 'FOREIGN') {
    const p = member.passportNumber.trim()
    if (!p) return '未填護照'
    return p.length > 4 ? `護照 ****${p.slice(-4)}` : `護照 ${p}`
  }
  const id = member.nationalId.trim().toUpperCase()
  if (!id) return '未填身分證'
  return id.length >= 6 ? `${id.slice(0, 3)}***${id.slice(-4)}` : id
}

export function validateSingleMember(
  member: HikerMember,
  allMembers: HikerMember[],
  prefix = ''
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const tag = prefix || member.name || '隊員'
  const baseId = `member-${member.id}`

  if (member.status === 'pending-invite') {
    issues.push({
      fieldId: `${baseId}-card`,
      label: `${tag}（等待自助填報）`,
      message: '尚未完成自助填報，請提醒隊友透過連結填寫，或由主揪展開代填。',
    })
    return issues
  }

  if (!member.name.trim()) {
    issues.push({
      fieldId: `${baseId}-name`,
      label: `${tag} — 姓名`,
      message: '請填寫與證件相符之真實姓名。',
    })
  }

  if (member.nationalityType === 'TW') {
    if (!member.nationalId.trim()) {
      issues.push({
        fieldId: `${baseId}-id`,
        label: `${tag} — 身分證字號`,
        message: '請填寫中華民國身分證字號（或切換為外籍護照）。',
      })
    } else if (!isValidTaiwanId(member.nationalId)) {
      issues.push({
        fieldId: `${baseId}-id`,
        label: `${tag} — 身分證字號`,
        message: '身分證字號格式或檢查碼不正確，請確認英文字母與 9 碼數字。',
      })
    }
  } else {
    if (!member.country.trim()) {
      issues.push({
        fieldId: `${baseId}-country`,
        label: `${tag} — 國籍`,
        message: '請選擇外籍隊員之護照國籍。',
      })
    }
    if (!isValidPassport(member.passportNumber)) {
      issues.push({
        fieldId: `${baseId}-passport`,
        label: `${tag} — 護照號碼`,
        message: '請填寫 6 至 12 碼英數字護照號碼（不含空格）。',
      })
    }
  }

  if (!member.birthDate) {
    issues.push({
      fieldId: `${baseId}-birth`,
      label: `${tag} — 出生日期`,
      message: '請填寫出生年月日以利法定實名核對。',
    })
  }

  if (!isValidTaiwanPhone(member.phone)) {
    issues.push({
      fieldId: `${baseId}-phone`,
      label: `${tag} — 行動電話`,
      message: '請填寫有效台灣手機號碼（09 開頭共 10 碼）或含國碼電話（如 +81...）。',
    })
  }

  if (!member.address.trim()) {
    issues.push({
      fieldId: `${baseId}-address`,
      label: `${tag} — 通訊地址`,
      message: '請填寫通訊地址（外籍山友可填在台住宿地址）。',
    })
  }

  if (!member.emergencyName.trim()) {
    issues.push({
      fieldId: `${baseId}-em-name`,
      label: `${tag} — 緊急聯絡人姓名`,
      message: '請填寫山下緊急聯絡人姓名。',
    })
  }

  if (!isValidTaiwanPhone(member.emergencyPhone)) {
    issues.push({
      fieldId: `${baseId}-em-phone`,
      label: `${tag} — 緊急聯絡人電話`,
      message: '請填寫有效緊急聯絡人電話。',
    })
  } else {
    // Safety guardrail: Emergency contact cannot be a member of the same climbing party
    const emPhoneNorm = normalizePhone(member.emergencyPhone)
    const emNameNorm = member.emergencyName.trim().toLowerCase()
    const duplicateTeammate = allMembers.find((other) => {
      if (other.status === 'pending-invite') return false
      const samePhone = other.phone && normalizePhone(other.phone) === emPhoneNorm
      const sameName = other.name.trim() && other.name.trim().toLowerCase() === emNameNorm
      return samePhone || sameName
    })
    if (duplicateTeammate) {
      issues.push({
        fieldId: `${baseId}-em-phone`,
        label: `${tag} — 緊急聯絡人重複警示`,
        message: `緊急聯絡人不可與同隊隊員（${duplicateTeammate.name}）重複，以免同行失聯時無法聯繫山下家屬。`,
      })
    }
  }

  return issues
}

export function validateStep(
  step: number,
  draft: ApplicationDraft,
  requiredSafetyIds: string[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  if (step === 1) {
    if (!draft.startDate) {
      issues.push({
        fieldId: 'step1-date',
        label: '入山日期',
        message: '請先於路線日曆選擇入山日期。',
      })
    }
    if (draft.partySize < 1) {
      issues.push({
        fieldId: 'step1-party-size',
        label: '隊伍人數',
        message: '隊伍人數至少須為 1 人。',
      })
    }
  }

  if (step === 2) {
    draft.daysPlan.forEach((dayItem, idx) => {
      if (!dayItem.routePoints.trim()) {
        issues.push({
          fieldId: `day-${dayItem.day}-route`,
          label: `第 ${dayItem.day} 天行程節點`,
          message: '請填寫當日預計行經之主要節點。',
        })
      }
      const isLastDay = idx === draft.daysPlan.length - 1
      if (!isLastDay && !dayItem.overnightCamp.trim()) {
        issues.push({
          fieldId: `day-${dayItem.day}-camp`,
          label: `第 ${dayItem.day} 天宿營地點`,
          message: '多日行程須明確填寫合法宿營山屋或營地以利搜救定位。',
        })
      }
    })
  }

  if (step === 3) {
    if (draft.members.length < draft.partySize) {
      issues.push({
        fieldId: 'step3-roster-count',
        label: '隊伍人數尚未補齊',
        message: `您於步驟 1 設定共 ${draft.partySize} 人，目前名冊僅有 ${draft.members.length} 人。請補齊隊員或調整人數。`,
      })
    }
    if (draft.members.length > draft.partySize) {
      issues.push({
        fieldId: 'step3-roster-count',
        label: '隊伍人數超過設定',
        message: `目前名冊共有 ${draft.members.length} 人，超過步驟 1 設定的 ${draft.partySize} 人。請同步更新人數或移除多餘隊員。`,
      })
    }
    const hasLeader = draft.members.some((m) => m.isLeader)
    if (!hasLeader && draft.members.length > 0) {
      issues.push({
        fieldId: 'step3-roster-count',
        label: '領隊指定',
        message: '每支隊伍必須指定 1 名領隊。',
      })
    }
    draft.members.forEach((m, index) => {
      const memberIssues = validateSingleMember(
        m,
        draft.members,
        m.name.trim() || `第 ${index + 1} 位隊員`
      )
      issues.push(...memberIssues)
    })
  }

  if (step === 4) {
    if (!draft.watcher.name.trim()) {
      issues.push({
        fieldId: 'watcher-name',
        label: '留守人姓名',
        message: '請指定 1 名山下留守人，掌握全隊行程並於逾時協助通報。',
      })
    }
    if (!isValidTaiwanPhone(draft.watcher.phone)) {
      issues.push({
        fieldId: 'watcher-phone',
        label: '留守人行動電話',
        message: '請填寫有效留守人行動電話（09 開頭共 10 碼）。',
      })
    } else {
      const wPhone = normalizePhone(draft.watcher.phone)
      const wName = draft.watcher.name.trim().toLowerCase()
      const conflict = draft.members.find(
        (m) =>
          (m.phone && normalizePhone(m.phone) === wPhone) ||
          (m.name.trim() && m.name.trim().toLowerCase() === wName)
      )
      if (conflict) {
        issues.push({
          fieldId: 'watcher-phone',
          label: '留守人不可為同隊隊員',
          message: `留守人與同隊隊員「${conflict.name}」重複，留守人必須是不參與本次行程之山下聯絡窗口。`,
        })
      }
    }

    const missingSafety = requiredSafetyIds.filter((id) => !draft.checkedSafetyIds.includes(id))
    if (missingSafety.length > 0) {
      issues.push({
        fieldId: `safety-${missingSafety[0]}`,
        label: '行前安全風險檢核',
        message: `尚有 ${missingSafety.length} 項安全檢核尚未確認勾選。`,
      })
    }

    if (draft.partySize === 1 && !draft.soloConfirmed) {
      issues.push({
        fieldId: 'safety-solo-confirm',
        label: '獨攀安全強化確認',
        message: '1 人獨攀行程須勾選確認已備妥離線地圖與通訊備案。',
      })
    }
  }

  return issues
}

export function addDays(dateStr: string, offsetDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d + offsetDays)
  const yyyy = dt.getFullYear()
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const dd = String(dt.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '尚未選擇'
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return `${m}/${d}（${weekdays[dt.getDay()]}）`
}
