import {
  AuditorRole,
  DayOfWeek,
  DepartmentCode,
  DepartmentRole,
  LeadershipRole,
  MonthKey,
  UserRole,
  WeekMeta,
} from "./types";

export interface DepartmentMeta {
  code: DepartmentCode;
  label: string;
  zone: string;
  defaultFormCode: string;
}

export const DEPARTMENTS: DepartmentMeta[] = [
  { code: "BL", label: "Box Build Line", zone: "Assembly Hall A", defaultFormCode: "FRM/BL/01" },
  { code: "CA", label: "Cable Assembly", zone: "Harness & Cable Wing", defaultFormCode: "FRM/CA/02" },
  { code: "CC", label: "Conformal Coating", zone: "PCBA Finishing Zone", defaultFormCode: "FRM/CC/06" },
  { code: "CE", label: "Customer Electronics", zone: "Assembly Hall B", defaultFormCode: "FRM/CE/03" },
  { code: "EMC", label: "Electro-Mechanical", zone: "Mechanical Wing", defaultFormCode: "FRM/EMC/04" },
  { code: "FN", label: "Finishing & Packing", zone: "Final Inspection Bay", defaultFormCode: "FRM/FN/02" },
  { code: "GD", label: "Goods Dispatch", zone: "Logistics & Shipping", defaultFormCode: "FRM/GD/01" },
  { code: "PI", label: "Process Inspection", zone: "Quality Assurance Floor", defaultFormCode: "FRM/PI/05" },
  { code: "SL", label: "Selective Soldering", zone: "PCBA Assembly Zone", defaultFormCode: "FRM/SL/03" },
  { code: "SMT", label: "Surface Mount Tech", zone: "Cleanroom SMT Floor", defaultFormCode: "FRM/SMT/08" },
  { code: "SW", label: "Switchgear Assembly", zone: "Industrial Systems Bay", defaultFormCode: "FRM/SW/02" },
  { code: "THT", label: "Through-Hole Tech", zone: "PCBA Assembly Zone", defaultFormCode: "FRM/THT/04" },
  { code: "VT", label: "Verification & Testing", zone: "Test Engineering Bay", defaultFormCode: "FRM/VT/03" },
  { code: "WH_IQC", label: "Warehouse & IQC", zone: "Stores & IQC Lab", defaultFormCode: "FRM/IQC/07" },
  { code: "Wire_Harness", label: "Wire Harness Mfg", zone: "Harness & Cable Wing", defaultFormCode: "FRM/WH/05" },
];

export const DEPARTMENT_CODES: DepartmentCode[] = DEPARTMENTS.map((d) => d.code);

export const DEPARTMENT_MAP: Record<DepartmentCode, DepartmentMeta> = DEPARTMENTS.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<DepartmentCode, DepartmentMeta>
);

export const LEADERSHIP_ROLES: LeadershipRole[] = [
  "Audit Chief",
  "Audit HOD",
  "Audit Manager",
];

export const AUDITOR_ROLES: AuditorRole[] = ["Auditor 1", "Auditor 2"];

export const DEPARTMENT_ROLES: DepartmentRole[] = [
  "Department Head",
  "Department Manager",
  "Department Engineer",
];

export const ALL_USER_ROLES: UserRole[] = [
  ...LEADERSHIP_ROLES,
  ...AUDITOR_ROLES,
  ...DEPARTMENT_ROLES,
];

export const DAYS_OF_WEEK: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const DAY_FULL_NAMES: Record<DayOfWeek, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};

export const MONTHS: MonthKey[] = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const DEMO_WEEKS: WeekMeta[] = [
  {
    weekKey: "2026-W48",
    label: "Week 48 (Previous)",
    dateRange: "Nov 23 – Nov 28, 2026",
    dates: {
      Mon: "2026-11-23",
      Tue: "2026-11-24",
      Wed: "2026-11-25",
      Thu: "2026-11-26",
      Fri: "2026-11-27",
      Sat: "2026-11-28",
    },
  },
  {
    weekKey: "2026-W49",
    label: "Week 49 (Current Week)",
    dateRange: "Nov 30 – Dec 05, 2026",
    dates: {
      Mon: "2026-11-30",
      Tue: "2026-12-01",
      Wed: "2026-12-02",
      Thu: "2026-12-03",
      Fri: "2026-12-04",
      Sat: "2026-12-05",
    },
  },
  {
    weekKey: "2026-W50",
    label: "Week 50 (Next Week)",
    dateRange: "Dec 07 – Dec 12, 2026",
    dates: {
      Mon: "2026-12-07",
      Tue: "2026-12-08",
      Wed: "2026-12-09",
      Thu: "2026-12-10",
      Fri: "2026-12-11",
      Sat: "2026-12-12",
    },
  },
];

export const CURRENT_WEEK_KEY = "2026-W49";
export const TODAY_DAY: DayOfWeek = "Mon";
export const STORAGE_KEY = "gpv_lanka_audit_management_v2";
