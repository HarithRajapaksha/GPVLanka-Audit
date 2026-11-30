"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  FileSpreadsheet,
  Shuffle,
  Upload,
} from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import {
  AUDITOR_ROLES,
  CURRENT_WEEK_KEY,
  DAYS_OF_WEEK,
  DEMO_WEEKS,
  DEPARTMENTS,
  DEPARTMENT_MAP,
  MONTHS,
} from "@/lib/constants";
import {
  downloadYearlyTemplateExcel,
  exportWeeklyScheduleToExcel,
  exportYearlyPlanToExcel,
  importWeeklyScheduleFromExcel,
  importYearlyPlanFromExcel,
} from "@/lib/excel";
import { findDayOverlapDepartments, getWeekMeta } from "@/lib/scheduler";
import {
  DepartmentCode,
  MonthKey,
  ScheduleSlotStatus,
  YearlyCellStatus,
} from "@/lib/types";
import { YearlyCellBadge } from "./StatusBadge";

const YEARLY_STATUS_CYCLE: YearlyCellStatus[] = [
  "Planned",
  "In Progress",
  "Completed",
  "Delayed",
  "Unscheduled",
];

export function ScheduleManagerView() {
  const {
    state,
    randomizeWeekSchedule,
    updateWeeklySlot,
    replaceWeekSlots,
    updateYearlyCell,
    replaceYearlyPlan,
    showToast,
  } = useAudit();

  const [activeTab, setActiveTab] = useState<"weekly" | "yearly">("weekly");
  const [selectedWeekKey, setSelectedWeekKey] = useState(CURRENT_WEEK_KEY);
  const [editingCell, setEditingCell] = useState<{
    dept: DepartmentCode;
    month: MonthKey;
  } | null>(null);

  const yearlyFileInputRef = useRef<HTMLInputElement>(null);
  const weeklyFileInputRef = useRef<HTMLInputElement>(null);

  const weekMeta = getWeekMeta(selectedWeekKey);
  const weekSlots = state.weeklySchedules.filter(
    (s) => s.weekKey === selectedWeekKey
  );
  const overlaps = findDayOverlapDepartments(
    state.weeklySchedules,
    selectedWeekKey
  );
  const overlapDays = Object.keys(overlaps);

  const handleYearlyImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { rows, matchedCount } = await importYearlyPlanFromExcel(
        file,
        state.yearlyPlan
      );
      replaceYearlyPlan(rows);
      showToast(`Imported ${matchedCount} rows from "${file.name}".`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to import Excel file.",
        "error"
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleWeeklyImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { slots, importedCount } = await importWeeklyScheduleFromExcel(
        file,
        selectedWeekKey
      );
      replaceWeekSlots(selectedWeekKey, slots);
      showToast(`Imported ${importedCount} slots into ${selectedWeekKey}.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to import weekly Excel.",
        "error"
      );
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("weekly")}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "weekly"
                ? "bg-[#0B1F3A] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Weekly (Mon–Sat)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("yearly")}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "yearly"
                ? "bg-[#0B1F3A] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Yearly Plan (.xlsx)
          </button>
        </div>

        {activeTab === "weekly" ? (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedWeekKey}
              onChange={(e) => setSelectedWeekKey(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1F3A]"
            >
              {DEMO_WEEKS.map((w) => (
                <option key={w.weekKey} value={w.weekKey}>
                  {w.label} ({w.dateRange})
                </option>
              ))}
            </select>

            <input
              ref={weeklyFileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleWeeklyImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => weeklyFileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" />
              Import .xlsx
            </button>
            <button
              type="button"
              onClick={() =>
                exportWeeklyScheduleToExcel(state.weeklySchedules, selectedWeekKey)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export .xlsx
            </button>
            <button
              type="button"
              onClick={() => randomizeWeekSchedule(selectedWeekKey)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14335C]"
            >
              <Shuffle className="h-3.5 w-3.5 text-sky-300" />
              Generate Random Weekly Schedule
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={yearlyFileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleYearlyImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={downloadYearlyTemplateExcel}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Template .xlsx
            </button>
            <button
              type="button"
              onClick={() => yearlyFileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" />
              Import .xlsx
            </button>
            <button
              type="button"
              onClick={() => exportYearlyPlanToExcel(state.yearlyPlan, "2026")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14335C]"
            >
              <Download className="h-3.5 w-3.5 text-sky-300" />
              Export Yearly .xlsx
            </button>
          </div>
        )}
      </div>

      {activeTab === "weekly" ? (
        <>
          {overlapDays.length > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Same-day department overlap on{" "}
                <strong>{overlapDays.join(", ")}</strong>. Pick different
                departments or click Generate Random Weekly Schedule.
              </span>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600">
                    <th className="w-32 border-r border-slate-200 px-3.5 py-2.5">
                      Auditor
                    </th>
                    {DAYS_OF_WEEK.map((day) => (
                      <th
                        key={day}
                        className="min-w-[155px] border-r border-slate-200 px-3 py-2.5 last:border-r-0"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[#0B1F3A]">{day}</span>
                          {selectedWeekKey === CURRENT_WEEK_KEY &&
                            day === "Mon" && (
                              <span className="rounded bg-sky-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                TODAY
                              </span>
                            )}
                        </div>
                        <div className="font-mono text-[10px] font-normal text-slate-400">
                          {weekMeta.dates[day]}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {AUDITOR_ROLES.map((auditorSlot) => {
                    const auditorUser = state.users.find(
                      (u) => u.role === auditorSlot
                    );
                    return (
                      <tr key={auditorSlot}>
                        <td className="border-r border-slate-200 bg-slate-50/70 px-3.5 py-3">
                          <div className="font-bold text-[#0B1F3A]">
                            {auditorSlot}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {auditorUser?.name}
                          </div>
                        </td>
                        {DAYS_OF_WEEK.map((day) => {
                          const slot = weekSlots.find(
                            (s) => s.day === day && s.auditorSlot === auditorSlot
                          );
                          const isOverlap = Boolean(
                            slot && overlaps[day]?.includes(slot.department)
                          );

                          return (
                            <td
                              key={`${auditorSlot}-${day}`}
                              className={`border-r border-slate-200 p-2.5 last:border-r-0 ${
                                isOverlap ? "bg-amber-50" : "bg-white"
                              }`}
                            >
                              {slot ? (
                                <div className="space-y-1.5">
                                  <select
                                    value={slot.department}
                                    onChange={(e) =>
                                      updateWeeklySlot(slot.id, {
                                        department: e.target
                                          .value as DepartmentCode,
                                      })
                                    }
                                    className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-[#0B1F3A]"
                                  >
                                    {DEPARTMENTS.map((d) => (
                                      <option key={d.code} value={d.code}>
                                        {d.code}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    value={slot.status}
                                    onChange={(e) =>
                                      updateWeeklySlot(slot.id, {
                                        status: e.target
                                          .value as ScheduleSlotStatus,
                                      })
                                    }
                                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700"
                                  >
                                    <option value="Scheduled">Scheduled</option>
                                    <option value="In Progress">
                                      In Progress
                                    </option>
                                    <option value="Completed">Completed</option>
                                  </select>
                                </div>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-3">
          {editingCell && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs">
              <span className="font-bold text-[#0B1F3A]">
                {editingCell.dept} — {editingCell.month}:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {YEARLY_STATUS_CYCLE.map((statusOption) => (
                  <button
                    key={statusOption}
                    type="button"
                    onClick={() =>
                      updateYearlyCell(editingCell.dept, editingCell.month, {
                        status: statusOption,
                      })
                    }
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {statusOption}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setEditingCell(null)}
                  className="rounded bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#0B1F3A] text-[11px] font-semibold text-white">
                    <th className="sticky left-0 z-10 w-40 border-r border-slate-700 bg-[#0B1F3A] px-3 py-2.5">
                      Department
                    </th>
                    {MONTHS.map((m) => (
                      <th
                        key={m}
                        className="min-w-[74px] border-r border-slate-700 px-1.5 py-2.5 text-center last:border-r-0"
                      >
                        {m}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {state.yearlyPlan.map((row) => (
                    <tr key={row.department} className="hover:bg-slate-50/70">
                      <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-3 py-2">
                        <div className="font-mono font-bold text-[#0B1F3A]">
                          {row.department}
                        </div>
                        <div className="truncate text-[10px] text-slate-400">
                          {DEPARTMENT_MAP[row.department]?.label}
                        </div>
                      </td>
                      {MONTHS.map((m) => {
                        const cell = row.months[m];
                        const isSelected =
                          editingCell?.dept === row.department &&
                          editingCell?.month === m;
                        return (
                          <td
                            key={`${row.department}-${m}`}
                            className={`border-r border-slate-200 p-1 last:border-r-0 ${
                              isSelected ? "bg-sky-50" : ""
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setEditingCell({
                                  dept: row.department,
                                  month: m,
                                })
                              }
                              className="w-full"
                            >
                              <YearlyCellBadge status={cell.status} />
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
