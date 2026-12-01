"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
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
    };
  });

  return (
    <div className="space-y-5">
      {/* Top Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Factory summary for all 15 departments
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate("schedule")}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View Schedule
          </button>
          <button
            type="button"
            onClick={() => setShowLogModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14335C]"
          >
            <Plus className="h-4 w-4" />
            Add Problem
          </button>
        </div>
      </div>

      {/* 4 Big Simple Number Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm font-medium text-slate-500">Audits Done</div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-[#0B1F3A]">
            {totalAudits}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm font-medium text-slate-500">Open Problems</div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-rose-700">
            {openCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm font-medium text-slate-500">Solved Rate</div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-emerald-700">
            {resolvedRate}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm font-medium text-slate-500">Today&apos;s Plan</div>
          <div className="mt-2 space-y-1 text-sm">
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

      {/* Two Clean Lists */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-6">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-base font-bold text-[#0B1F3A]">
              Problems by Department
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                  <th className="px-5 py-2.5">Department</th>
                  <th className="px-3 py-2.5 text-center">Open</th>
                  <th className="px-3 py-2.5 text-center">Working</th>
                  <th className="px-3 py-2.5 text-center">Solved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deptSummary.map((d) => (
                  <tr
                    key={d.code}
                    onClick={() => onSelectDeptForProblems(d.code)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-5 py-2.5">
                      <span className="font-mono font-bold text-[#0B1F3A]">
                        {d.code}
                      </span>
                      <span className="ml-2 text-xs text-slate-500">
                        {d.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono">
                      {d.open > 0 ? (
                        <span className="rounded bg-rose-50 px-2 py-0.5 font-bold text-rose-700">
                          {d.open}
                        </span>
                      ) : (
                        <span className="text-slate-300">0</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono">
                      {d.inProgress > 0 ? (
                        <span className="rounded bg-amber-50 px-2 py-0.5 font-bold text-amber-700">
                          {d.inProgress}
                        </span>
                      ) : (
                        <span className="text-slate-300">0</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono">
                      {d.resolved > 0 ? (
                        <span className="rounded bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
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
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-base font-bold text-[#0B1F3A]">
              Latest Problems
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("problems")}
              className="text-sm font-semibold text-[#0B1F3A] hover:underline"
            >
              See All ({state.problems.length})
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {state.problems.slice(0, 6).map((prob) => (
              <div key={prob.id} className="px-5 py-3.5 hover:bg-slate-50">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                      {prob.department}
                    </span>
                    <SeverityBadge severity={prob.severity} />
                  </div>
                  <ProblemStatusBadge status={prob.status} />
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-800">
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
