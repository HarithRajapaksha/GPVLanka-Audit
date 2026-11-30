import {
  AUDITOR_ROLES,
  DAYS_OF_WEEK,
  DEMO_WEEKS,
  DEPARTMENT_CODES,
} from "./constants";
import { AuditorRole, DayOfWeek, DepartmentCode, WeeklyScheduleSlot } from "./types";

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getWeekMeta(weekKey: string) {
  return (
    DEMO_WEEKS.find((w) => w.weekKey === weekKey) ?? {
      weekKey,
      label: weekKey,
      dateRange: "Custom Week",
      dates: {
        Mon: "2026-11-30",
        Tue: "2026-12-01",
        Wed: "2026-12-02",
        Thu: "2026-12-03",
        Fri: "2026-12-04",
        Sat: "2026-12-05",
      },
    }
  );
}

/**
 * Randomly assigns 1 department per day to Auditor 1 and 1 distinct department
 * per day to Auditor 2 across Mon-Sat (12 slots total, zero daily or weekly overlap).
 * Prioritizes departments less frequently covered in other weeks so all 15
 * departments rotate fairly.
 */
export function generateRandomWeeklySchedule(
  weekKey: string,
  allExistingSlots: WeeklyScheduleSlot[]
): WeeklyScheduleSlot[] {
  const weekMeta = getWeekMeta(weekKey);

  const usageCounts = new Map<DepartmentCode, number>();
  for (const dept of DEPARTMENT_CODES) {
    usageCounts.set(dept, 0);
  }
  for (const slot of allExistingSlots) {
    if (slot.weekKey !== weekKey) {
      usageCounts.set(slot.department, (usageCounts.get(slot.department) ?? 0) + 1);
    }
  }

  const groupedByUsage = new Map<number, DepartmentCode[]>();
  for (const dept of DEPARTMENT_CODES) {
    const count = usageCounts.get(dept) ?? 0;
    const list = groupedByUsage.get(count) ?? [];
    list.push(dept);
    groupedByUsage.set(count, list);
  }

  const sortedCounts = Array.from(groupedByUsage.keys()).sort((a, b) => a - b);
  const prioritizedPool: DepartmentCode[] = [];
  for (const count of sortedCounts) {
    prioritizedPool.push(...shuffleArray(groupedByUsage.get(count) ?? []));
  }

  // 6 days (Mon-Sat) × 2 auditors = 12 distinct departments
  const slotsNeeded = DAYS_OF_WEEK.length * 2;
  const chosenTwelve = shuffleArray(prioritizedPool.slice(0, slotsNeeded));

  const newSlots: WeeklyScheduleSlot[] = [];
  DAYS_OF_WEEK.forEach((day, idx) => {
    const deptForAuditor1 = chosenTwelve[idx * 2];
    const deptForAuditor2 = chosenTwelve[idx * 2 + 1];

    const pair: Array<{ auditorSlot: AuditorRole; department: DepartmentCode }> = [
      { auditorSlot: AUDITOR_ROLES[0], department: deptForAuditor1 },
      { auditorSlot: AUDITOR_ROLES[1], department: deptForAuditor2 },
    ];

    for (const item of pair) {
      newSlots.push({
        id: `sched-${weekKey}-${day}-${item.auditorSlot.replace(" ", "").toLowerCase()}`,
        weekKey,
        day,
        dateLabel: weekMeta.dates[day],
        auditorSlot: item.auditorSlot,
        department: item.department,
        status: "Scheduled",
        notes: "Auto-assigned via fair 1-to-1 weekly randomizer",
      });
    }
  });

  return newSlots;
}

export function findDayOverlapDepartments(
  slots: WeeklyScheduleSlot[],
  weekKey: string
): Partial<Record<DayOfWeek, DepartmentCode[]>> {
  const overlaps: Partial<Record<DayOfWeek, DepartmentCode[]>> = {};
  for (const day of DAYS_OF_WEEK) {
    const daySlots = slots.filter((s) => s.weekKey === weekKey && s.day === day);
    if (daySlots.length >= 2) {
      const seen = new Set<DepartmentCode>();
      const dupes: DepartmentCode[] = [];
      for (const s of daySlots) {
        if (seen.has(s.department)) dupes.push(s.department);
        seen.add(s.department);
      }
      if (dupes.length > 0) overlaps[day] = dupes;
    }
  }
  return overlaps;
}
