"use client";

import React, { useState } from "react";
import { PlusCircle } from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { CURRENT_WEEK_KEY, DEPARTMENTS, TODAY_DAY } from "@/lib/constants";
import { AppView, DepartmentCode } from "@/lib/types";
import { LogProblemModal } from "./LogProblemModal";
import { ProblemStatusBadge, SeverityBadge } from "./StatusBadge";

export function DashboardView({
  onNavigate,
  onSelectDeptForProblems,
}: {
  onNavigate: (view: AppView) => void;
  onSelectDeptForProblems: (dept: DepartmentCode) => void;
}) {
  const { state } = useAudit();
  const [showLogModal, setShowLogModal] = useState(false);

  const totalAudits =
    state.inspections.length +
    state.weeklySchedules.filter(
      (s) => s.status === "Completed" && s.weekKey === CURRENT_WEEK_KEY
    ).length;
  const openCount = state.problems.filter((p) => p.status === "Open").length;
  const resolvedCount = state.problems.filter(
    (p) => p.status === "Resolved"
  ).length;
  const resolvedRate =
    state.problems.length > 0
      ? Math.round((resolvedCount / state.problems.length) * 100)
      : 100;

  const todaySlots = state.weeklySchedules.filter(
    (s) => s.weekKey === CURRENT_WEEK_KEY && s.day === TODAY_DAY
  );

  const deptSummary = DEPARTMENTS.map((d) => {
    const items = state.problems.filter((p) => p.department === d.code);
    return {
      code: d.code,
      label: d.label,
      open: items.filter((p) => p.status === "Open").length,
      inProgress: items.filter((p) => p.status === "In Progress").length,
      resolved: items.filter((p) => p.status === "Resolved").length,
      total: items.length,
    };
  });

  return (
    <div className="space-y-5">
      {/* Simple Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Factory overview across all 15 GPV Lanka departments ({CURRENT_WEEK_KEY})
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate("schedule")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Open Schedule
          </button>
          <button
            type="button"
            onClick={() => setShowLogModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#14335C]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Log Problem
          </button>
        </div>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Total Audits</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#0B1F3A]">
            {totalAudits}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Open Problems</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-rose-700">
            {openCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Resolved Rate</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-emerald-700">
            {resolvedRate}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            Today&apos;s Assigned
          </div>
          <div className="mt-1.5 space-y-1 text-xs">
            {todaySlots.map((slot) => (
              <div key={slot.id} className="flex justify-between">
                <span className="text-slate-500">{slot.auditorSlot}</span>
                <span className="font-mono font-bold text-[#0B1F3A]">
                  {slot.department}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two Clean Columns: 15 Dept Summary Table + Recent Problems */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-6">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-bold text-[#0B1F3A]">
              Department Problem Summary (15 Departments)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                  <th className="px-4 py-2">Department</th>
                  <th className="px-3 py-2 text-center">Open</th>
                  <th className="px-3 py-2 text-center">In Prog</th>
                  <th className="px-3 py-2 text-center">Resolved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deptSummary.map((d) => (
                  <tr
                    key={d.code}
                    onClick={() => onSelectDeptForProblems(d.code)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-4 py-2">
                      <span className="font-mono font-bold text-[#0B1F3A]">
                        {d.code}
                      </span>
                      <span className="ml-2 text-slate-500">{d.label}</span>
                    </td>
                    <td className="px-3 py-2 text-center font-mono">
                      {d.open > 0 ? (
                        <span className="rounded bg-rose-50 px-1.5 py-0.5 font-bold text-rose-700">
                          {d.open}
                        </span>
                      ) : (
                        <span className="text-slate-300">0</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-center font-mono">
                      {d.inProgress > 0 ? (
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 font-bold text-amber-700">
                          {d.inProgress}
                        </span>
                      ) : (
                        <span className="text-slate-300">0</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-center font-mono">
                      {d.resolved > 0 ? (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">
                          {d.resolved}
                        </span>
                      ) : (
                        <span className="text-slate-300">0</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-bold text-[#0B1F3A]">
              Recent Audit Problems
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("problems")}
              className="text-xs font-semibold text-[#0B1F3A] hover:underline"
            >
              View All ({state.problems.length})
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {state.problems.slice(0, 6).map((prob) => (
              <div key={prob.id} className="px-4 py-3 hover:bg-slate-50">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                      {prob.department}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {prob.code}
                    </span>
                    <SeverityBadge severity={prob.severity} />
                  </div>
                  <ProblemStatusBadge status={prob.status} />
                </div>
                <p className="mt-1 text-xs font-medium text-slate-800">
                  {prob.title}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <LogProblemModal
        isOpen={showLogModal}
        onClose={() => setShowLogModal(false)}
      />
    </div>
  );
}
