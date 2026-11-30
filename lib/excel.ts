import * as XLSX from "xlsx";
import {
  DAYS_OF_WEEK,
  DEPARTMENT_CODES,
  DEPARTMENT_MAP,
  MONTHS,
} from "./constants";
import { getWeekMeta } from "./scheduler";
import {
  AuditorRole,
  DayOfWeek,
  DepartmentCode,
  MonthKey,
  ScheduleSlotStatus,
  WeeklyScheduleSlot,
  YearlyCellStatus,
  YearlyPlanRow,
} from "./types";

function normalizeDepartmentCode(raw: unknown): DepartmentCode | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  const exact = DEPARTMENT_CODES.find(
    (code) => code.toLowerCase() === trimmed.toLowerCase()
  );
  return exact ?? null;
}

function normalizeYearlyStatus(raw: unknown): YearlyCellStatus {
  if (typeof raw !== "string") return "Unscheduled";
  const val = raw.trim().toLowerCase();
  if (val.includes("comp") || val === "done" || val === "c") return "Completed";
  if (val.includes("prog") || val === "active" || val === "ip") return "In Progress";
  if (val.includes("delay") || val === "overdue" || val === "d") return "Delayed";
  if (val.includes("plan") || val === "p" || val === "scheduled" || val === "x")
    return "Planned";
  return "Unscheduled";
}

function normalizeScheduleStatus(raw: unknown): ScheduleSlotStatus {
  if (typeof raw !== "string") return "Scheduled";
  const val = raw.trim().toLowerCase();
  if (val.includes("comp") || val === "done") return "Completed";
  if (val.includes("prog") || val === "active") return "In Progress";
  return "Scheduled";
}

function normalizeDay(raw: unknown): DayOfWeek | null {
  if (typeof raw !== "string") return null;
  const val = raw.trim().slice(0, 3).toLowerCase();
  const match = DAYS_OF_WEEK.find((d) => d.toLowerCase() === val);
  return match ?? null;
}

function normalizeAuditor(raw: unknown): AuditorRole | null {
  if (typeof raw !== "string") return null;
  const val = raw.trim().toLowerCase();
  if (val.includes("1")) return "Auditor 1";
  if (val.includes("2")) return "Auditor 2";
  return null;
}

export function exportYearlyPlanToExcel(
  yearlyPlan: YearlyPlanRow[],
  year = "2026"
): void {
  const rows = yearlyPlan.map((row) => {
    const meta = DEPARTMENT_MAP[row.department];
    let plannedCount = 0;
    let completedCount = 0;

    const record: Record<string, string | number> = {
      Department: row.department,
      "Department Name": meta?.label ?? row.department,
      Zone: meta?.zone ?? "",
    };

    for (const month of MONTHS) {
      const cell = row.months[month];
      if (cell.status !== "Unscheduled") plannedCount += 1;
      if (cell.status === "Completed") completedCount += 1;
      record[month] =
        cell.status === "Unscheduled"
          ? "-"
          : cell.auditorSlot
            ? `${cell.status} (${cell.auditorSlot})`
            : cell.status;
    }

    record["Planned Months"] = plannedCount;
    record["Completed Audits"] = completedCount;
    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [
    { wch: 15 },
    { wch: 30 },
    { wch: 24 },
    ...MONTHS.map(() => ({ wch: 22 })),
    { wch: 15 },
    { wch: 16 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `Yearly_Audit_Plan_${year}`);
  XLSX.writeFile(workbook, `GPV_Lanka_Yearly_Audit_Plan_${year}.xlsx`);
}

export function downloadYearlyTemplateExcel(): void {
  const rows = DEPARTMENT_CODES.map((code, index) => {
    const meta = DEPARTMENT_MAP[code];
    const row: Record<string, string> = {
      Department: code,
      "Department Name": meta.label,
      Zone: meta.zone,
    };
    MONTHS.forEach((m, mIdx) => {
      row[m] = (index + mIdx) % 3 === 0 ? "Planned" : "-";
    });
    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [
    { wch: 15 },
    { wch: 30 },
    { wch: 24 },
    ...MONTHS.map(() => ({ wch: 14 })),
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Yearly_Template");
  XLSX.writeFile(workbook, "GPV_Lanka_Yearly_Audit_Template.xlsx");
}

export async function importYearlyPlanFromExcel(
  file: File,
  fallbackPlan: YearlyPlanRow[]
): Promise<{ rows: YearlyPlanRow[]; matchedCount: number }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("The uploaded Excel workbook contains no sheets.");
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  if (rawRows.length === 0) {
    throw new Error("The uploaded Excel sheet is empty.");
  }

  const byDept = new Map<DepartmentCode, YearlyPlanRow>();
  for (const baseRow of fallbackPlan) {
    byDept.set(baseRow.department, {
      department: baseRow.department,
      months: { ...baseRow.months },
    });
  }

  let matchedCount = 0;

  for (const rawRow of rawRows) {
    const deptRaw =
      rawRow["Department"] ??
      rawRow["Dept"] ??
      rawRow["Department Code"] ??
      rawRow["Code"];
    const dept = normalizeDepartmentCode(deptRaw);
    if (!dept) continue;

    matchedCount += 1;
    const existing = byDept.get(dept);
    if (!existing) continue;

    const updatedMonths = { ...existing.months };
    for (const month of MONTHS) {
      const cellVal = rawRow[month] ?? rawRow[month.toUpperCase()];
      if (cellVal !== undefined && String(cellVal).trim() !== "") {
        const status = normalizeYearlyStatus(cellVal);
        const rawStr = String(cellVal);
        const auditorSlot = rawStr.includes("1")
          ? "Auditor 1"
          : rawStr.includes("2")
            ? "Auditor 2"
            : existing.months[month]?.auditorSlot;
        updatedMonths[month as MonthKey] = {
          ...existing.months[month],
          status,
          auditorSlot: status === "Unscheduled" ? undefined : auditorSlot,
        };
      }
    }

    byDept.set(dept, {
      department: dept,
      months: updatedMonths,
    });
  }

  if (matchedCount === 0) {
    throw new Error(
      "No valid GPV department codes (e.g. SMT, THT, Wire_Harness, WH_IQC) found under a 'Department' column."
    );
  }

  return {
    rows: DEPARTMENT_CODES.map((code) => byDept.get(code)!),
    matchedCount,
  };
}

export function exportWeeklyScheduleToExcel(
  slots: WeeklyScheduleSlot[],
  weekKey: string
): void {
  const weekSlots = slots
    .filter((s) => s.weekKey === weekKey)
    .sort(
      (a, b) =>
        DAYS_OF_WEEK.indexOf(a.day) - DAYS_OF_WEEK.indexOf(b.day) ||
        a.auditorSlot.localeCompare(b.auditorSlot)
    );

  const rows = weekSlots.map((slot) => ({
    Week: slot.weekKey,
    Day: slot.day,
    Date: slot.dateLabel,
    Auditor: slot.auditorSlot,
    Department: slot.department,
    "Department Name": DEPARTMENT_MAP[slot.department]?.label ?? slot.department,
    Status: slot.status,
    "Score %": slot.scorePercent !== undefined ? `${slot.scorePercent}%` : "-",
    Notes: slot.notes ?? "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [
    { wch: 12 },
    { wch: 8 },
    { wch: 14 },
    { wch: 12 },
    { wch: 16 },
    { wch: 30 },
    { wch: 14 },
    { wch: 10 },
    { wch: 38 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `Weekly_${weekKey}`);
  XLSX.writeFile(workbook, `GPV_Lanka_Weekly_Schedule_${weekKey}.xlsx`);
}

export async function importWeeklyScheduleFromExcel(
  file: File,
  targetWeekKey: string
): Promise<{ slots: WeeklyScheduleSlot[]; importedCount: number }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("The uploaded Excel workbook contains no sheets.");
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  const weekMeta = getWeekMeta(targetWeekKey);
  const parsedSlots: WeeklyScheduleSlot[] = [];

  for (const row of rawRows) {
    const day = normalizeDay(row["Day"]);
    const auditorSlot = normalizeAuditor(row["Auditor"]);
    const department = normalizeDepartmentCode(row["Department"] ?? row["Dept"]);
    if (!day || !auditorSlot || !department) continue;

    parsedSlots.push({
      id: `sched-${targetWeekKey}-${day}-${auditorSlot.replace(" ", "").toLowerCase()}`,
      weekKey: targetWeekKey,
      day,
      dateLabel:
        typeof row["Date"] === "string" && row["Date"].trim()
          ? row["Date"].trim()
          : weekMeta.dates[day],
      auditorSlot,
      department,
      status: normalizeScheduleStatus(row["Status"]),
      notes: typeof row["Notes"] === "string" ? row["Notes"] : "",
    });
  }

  if (parsedSlots.length === 0) {
    throw new Error(
      "Could not parse weekly rows. Expected columns: Day (Mon-Sat), Auditor (Auditor 1 / Auditor 2), Department (e.g. CC, SMT)."
    );
  }

  return {
    slots: parsedSlots,
    importedCount: parsedSlots.length,
  };
}
