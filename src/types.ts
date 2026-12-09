export type TrailGrade = 'A' | 'B' | 'C' | 'D'

export type PermitAgencyType =
  | 'national-park'
  | 'forestry-hut'
  | 'police-entry'
  | 'nature-reserve'

export type PermitFilterCategory =
  | 'all'
  | 'multi-agency'
  | 'park-only'
  | 'police-only'
  | 'reserve'
  | 'no-permit'

export interface MountainCategory {
  id: string
  name: string
  region: string
  jurisdiction: string
  summary: string
  peaks: string[]
  isBaiyueGroup: boolean
}

export interface PermitRequirement {
  id: string
  type: PermitAgencyType
  title: string
  agency: string
  required: boolean
  windowSummary: string
  autoLinked?: boolean
  note?: string
}

export interface DayPlanItem {
  day: number
  title: string
  routePoints: string
  overnightCamp: string
  estimatedHours: string
  retreatPoint: string
}

export interface RouteTemplate {
  id: string
  label: string
  days: number
  nights: number
  plan: DayPlanItem[]
}

export interface ElevationPoint {
  label: string
  distanceKm: number
  elevationM: number
  isCamp?: boolean
  isPeak?: boolean
}

export interface RouteInfo {
  id: string
  categoryId: string
  name: string
  subtitle: string
  region: string
  peaks: string[]
  grade: TrailGrade
  gradeLabel: string
  peakElevationM: number
  distanceKm: number
  elevationGainM: number
  defaultDays: number
  defaultNights: number
  maxPartySize: number
  requiresLottery: boolean
  policeOnly: boolean
  parkOnly?: boolean
  natureReserveOnly?: boolean
  noPermitRequired?: boolean
  downloadDaysBefore: number
  weatherStatus: 'clear' | 'caution' | 'alert'
  weatherSummary: string
  trailNotice?: string
  specialRegulationNote?: string
  emergencyJurisdiction: {
    policeUnit: string
    policePhone: string
    parkUnit: string
    parkPhone: string
  }
  permits: PermitRequirement[]
  notRequiredNotes: string[]
  templates: RouteTemplate[]
  elevationProfile: ElevationPoint[]
  safetyChecklist: {
    id: string
    text: string
  }[]
}

export type CalendarDayStatus =
  | 'available'
  | 'lottery'
  | 'low'
  | 'holiday-cutoff'
  | 'full'
  | 'closed'

export interface CalendarDayCell {
  dateStr: string // YYYY-MM-DD
  dayNum: number
  weekday: number // 0=Sun..6=Sat
  status: CalendarDayStatus
  remainingSpots?: number
  waitlistTeams?: number
  holidayName?: string
  cutoffNote?: string
  reason?: string
}

export type NationalityType = 'TW' | 'FOREIGN'

export interface HikerMember {
  id: string
  name: string
  nationalityType: NationalityType
  nationalId: string
  passportNumber: string
  country: string
  birthDate: string
  phone: string
  address: string
  emergencyName: string
  emergencyPhone: string
  isLeader: boolean
  status: 'complete' | 'pending-invite' | 'incomplete'
  inviteLabel?: string
}

export interface WatcherContact {
  id: string
  name: string
  relation: string
  phone: string
  email: string
}

export interface ApplicationDraft {
  id: string
  routeId: string
  startDate: string
  endDate: string
  secondChoiceDate?: string
  templateId: string
  partySize: number
  daysPlan: DayPlanItem[]
  members: HikerMember[]
  watcher: WatcherContact
  autoNotifyWatcher: boolean
  latestReturnTime: string
  checkedSafetyIds: string[]
  soloConfirmed: boolean
  currentStep: 1 | 2 | 3 | 4 | 5
  updatedAt: string
  inviteCode?: string
}

export type TripLifecycleStatus =
  | 'reviewing'
  | 'approved-locked'
  | 'approved-ready'
  | 'active'
  | 'overdue'
  | 'completed'

export interface AgencySubStatus {
  agency: string
  permitTitle: string
  type: PermitAgencyType
  status: 'pending' | 'approved' | 'lottery-won' | 'auto-linked'
  officialCode: string
  updatedAt: string
}

export interface SubmittedTrip {
  id: string
  masterCode: string
  routeId: string
  routeName: string
  startDate: string
  endDate: string
  days: number
  nights: number
  lifecycle: TripLifecycleStatus
  daysUntilDownload: number
  downloadOpenDate: string
  latestReturnDateTime: string
  watcher: WatcherContact
  watcherNotifiedAt: string
  members: HikerMember[]
  daysPlan: DayPlanItem[]
  agencyStatuses: AgencySubStatus[]
  submittedAt: string
  safeReturnAt?: string
  extendedHours?: number
}

export interface ValidationIssue {
  fieldId: string
  label: string
  message: string
}

export type MainTab = 'explore' | 'trips' | 'contacts'

export type AppView =
  | { name: 'explore' }
  | { name: 'route-detail'; routeId: string }
  | { name: 'wizard'; draftId: string; returnToSummary?: boolean }
  | { name: 'member-self-fill'; draftId: string; memberId: string }
  | { name: 'trips' }
  | { name: 'trip-pass'; tripId: string }
  | { name: 'offline-pass'; tripId: string }
  | { name: 'contacts' }
