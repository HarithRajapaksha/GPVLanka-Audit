export type DepartmentCode =
  | "BL"
  | "CA"
  | "CC"
  | "CE"
  | "EMC"
  | "FN"
  | "GD"
  | "PI"
  | "SL"
  | "SMT"
  | "SW"
  | "THT"
  | "VT"
  | "WH_IQC"
  | "Wire_Harness";

export type LeadershipRole = "Audit Chief" | "Audit HOD" | "Audit Manager";
export type AuditorRole = "Auditor 1" | "Auditor 2";
export type DepartmentRole =
  | "Department Head"
  | "Department Manager"
  | "Department Engineer";

export type UserRole = LeadershipRole | AuditorRole | DepartmentRole;

export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";

export type MonthKey =
  | "Jan"
  | "Feb"
  | "Mar"
  | "Apr"
  | "May"
  | "Jun"
  | "Jul"
  | "Aug"
  | "Sep"
  | "Oct"
  | "Nov"
  | "Dec";

export type ProblemSeverity = "Minor" | "Major" | "Critical";
export type ProblemStatus = "Open" | "In Progress" | "Resolved";
export type ScheduleSlotStatus = "Scheduled" | "In Progress" | "Completed";
export type YearlyCellStatus =
  | "Planned"
  | "In Progress"
  | "Completed"
  | "Delayed"
  | "Unscheduled";

export type ChecklistAnswerStatus = "Pass" | "Fail" | "N/A";

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  department?: DepartmentCode;
  departments?: DepartmentCode[];
  epfNumber?: string;
  createdAt: string;
}

export interface ChecklistQuestion {
  id: string;
  code: string;
  section: string;
  question: string;
  tolerance: string;
  critical: boolean;
}

export interface ReferenceImage {
  id: string;
  title: string;
  caption: string;
  url: string;
  uploadedAt: string;
}

export interface DepartmentChecklist {
  department: DepartmentCode;
  formCode: string;
  formVersion: string;
  questions: ChecklistQuestion[];
  referenceImages: ReferenceImage[];
  updatedAt: string;
}

export interface WeeklyScheduleSlot {
  id: string;
  weekKey: string;
  day: DayOfWeek;
  dateLabel: string;
  auditorSlot: AuditorRole;
  department: DepartmentCode;
  status: ScheduleSlotStatus;
  scorePercent?: number;
  completedAt?: string;
  notes?: string;
}

export interface WeekMeta {
  weekKey: string;
  label: string;
  dateRange: string;
  dates: Record<DayOfWeek, string>;
}

export interface YearlyPlanCell {
  status: YearlyCellStatus;
  auditorSlot?: AuditorRole;
  targetWeek?: string;
  notes?: string;
}

export interface YearlyPlanRow {
  department: DepartmentCode;
  months: Record<MonthKey, YearlyPlanCell>;
}

export interface InspectionResponseItem {
  questionId: string;
  code: string;
  section: string;
  question: string;
  tolerance: string;
  status: ChecklistAnswerStatus;
  remarks: string;
}

export interface FiveSFindingRow {
  id: string;
  pillar: "1S Sort" | "2S Set in Order" | "3S Shine" | "4S Standardize" | "5S Sustain";
  location: string;
  observation: string;
  actionRequired: string;
  status: "Open" | "Corrected";
}

export interface AuditMetadata {
  date: string;
  startTime: string;
  endTime: string;
  auditorEpf: string;
  itemCode: string;
}

export interface AuditInspectionRecord {
  id: string;
  weekKey: string;
  day: DayOfWeek;
  department: DepartmentCode;
  formCode: string;
  formVersion: string;
  metadata: AuditMetadata;
  auditorUserId: string;
  auditorName: string;
  auditorSlot: AuditorRole;
  responses: InspectionResponseItem[];
  fiveSFindings: FiveSFindingRow[];
  passCount: number;
  failCount: number;
  naCount: number;
  scorePercent: number;
  submittedAt: string;
}

export interface ProblemSolution {
  rootCause: string;
  correctiveAction: string;
  targetDate: string;
  completionDate?: string;
  submittedByUserId: string;
  submittedByName: string;
  submittedByRole: UserRole;
  submittedAt: string;
}

export interface ProblemPhoto {
  id: string;
  name: string;
  url: string;
  addedAt: string;
}

export interface AuditProblem {
  id: string;
  code: string;
  department: DepartmentCode;
  title: string;
  description: string;
  severity: ProblemSeverity;
  status: ProblemStatus;
  areaOrLine: string;
  linkedQuestionCode?: string;
  itemCode?: string;
  photos?: ProblemPhoto[];
  reportedByUserId: string;
  reportedByName: string;
  reportedByRole: UserRole;
  reportedAt: string;
  solution?: ProblemSolution;
}

export interface AuditSystemState {
  users: User[];
  checklists: Record<DepartmentCode, DepartmentChecklist>;
  weeklySchedules: WeeklyScheduleSlot[];
  yearlyPlan: YearlyPlanRow[];
  inspections: AuditInspectionRecord[];
  problems: AuditProblem[];
}

export type AppView =
  | "dashboard"
  | "schedule"
  | "checklists"
  | "auditor-workspace"
  | "problems"
  | "users";
