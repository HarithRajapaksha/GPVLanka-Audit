"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Lock,
  Plus,
  Search,
  Wrench,
  X,
} from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import {
  CURRENT_WEEK_KEY,
  DEPARTMENTS,
  DEPARTMENT_MAP,
} from "@/lib/constants";
import {
  canDirectLogInProblemsPortal,
  canSubmitSolution,
  canViewAllDepartments,
  getUserDepartments,
  isAuditorRole,
  isReadOnlyEngineer,
} from "@/lib/permissions";
import {
  AuditProblem,
  DepartmentCode,
  ProblemSeverity,
  ProblemStatus,
} from "@/lib/types";
import { LogProblemModal } from "./LogProblemModal";
import { ProblemPhotoGallery } from "./ProblemPhotoPicker";
import { ProblemStatusBadge, SeverityBadge } from "./StatusBadge";

export function ProblemsPortalView({
  initialDepartmentFilter = "ALL",
}: {
  initialDepartmentFilter?: DepartmentCode | "ALL";
}) {
  const { state, currentUser, submitProblemSolution } = useAudit();

  const isLeader = currentUser ? canViewAllDepartments(currentUser.role) : false;
  const isAud = currentUser ? isAuditorRole(currentUser.role) : false;
  const isEngineer = currentUser ? isReadOnlyEngineer(currentUser.role) : false;
  const allowResolve = currentUser ? canSubmitSolution(currentUser.role) : false;
  const allowLog = currentUser
    ? canDirectLogInProblemsPortal(currentUser.role)
    : false;

  const userDepts = useMemo(
    () => getUserDepartments(currentUser),
    [currentUser]
  );

  const auditorAssignedDepts = useMemo(() => {
    if (!currentUser || !isAud) return [];
    const set = new Set<DepartmentCode>();
    for (const slot of state.weeklySchedules) {
      if (
        slot.weekKey === CURRENT_WEEK_KEY &&
        slot.auditorSlot === currentUser.role
      ) {
        set.add(slot.department);
      }
    }
    return Array.from(set);
  }, [currentUser, isAud, state.weeklySchedules]);

  const [deptFilter, setDeptFilter] = useState<DepartmentCode | "ALL">(
    isLeader ? initialDepartmentFilter : "ALL"
  );
  const [statusFilter, setStatusFilter] = useState<ProblemStatus | "ALL">("ALL");
  const [severityFilter, setSeverityFilter] = useState<ProblemSeverity | "ALL">(
    "ALL"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [showLogModal, setShowLogModal] = useState(false);

  const [resolvingProblem, setResolvingProblem] = useState<AuditProblem | null>(
    null
  );
  const [rootCause, setRootCause] = useState("");
  const [correctiveAction, setCorrectiveAction] = useState("");
  const [targetDate, setTargetDate] = useState("2026-12-05");
  const [completionDate, setCompletionDate] = useState("2026-11-30");
  const [solutionStatus, setSolutionStatus] = useState<
    "Resolved" | "In Progress"
  >("Resolved");

  const scopedProblems = useMemo(() => {
    if (!currentUser) return [];
    if (isLeader) return state.problems;
    if (isAud) {
      return state.problems.filter(
        (p) =>
          auditorAssignedDepts.includes(p.department) ||
          p.reportedByUserId === currentUser.id
      );
    }
    return state.problems.filter((p) => userDepts.includes(p.department));
  }, [
    currentUser,
    isLeader,
    isAud,
    state.problems,
    auditorAssignedDepts,
    userDepts,
  ]);

  const showDeptFilterDropdown = isLeader || isAud || userDepts.length > 1;

  const selectableDepts = useMemo(() => {
    if (isLeader) return DEPARTMENTS;
    if (isAud) {
      return DEPARTMENTS.filter((d) => auditorAssignedDepts.includes(d.code));
    }
    return DEPARTMENTS.filter((d) => userDepts.includes(d.code));
  }, [isLeader, isAud, auditorAssignedDepts, userDepts]);

  const filteredProblems = useMemo(() => {
    return scopedProblems.filter((p) => {
      if (
        showDeptFilterDropdown &&
        deptFilter !== "ALL" &&
        p.department !== deptFilter
      ) {
        return false;
      }
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (severityFilter !== "ALL" && p.severity !== severityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${p.code} ${p.title} ${p.description} ${p.areaOrLine} ${p.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    scopedProblems,
    showDeptFilterDropdown,
    deptFilter,
    statusFilter,
    severityFilter,
    searchQuery,
  ]);

  const openResolveModal = (prob: AuditProblem) => {
    if (!allowResolve) return;
    setResolvingProblem(prob);
    setRootCause(prob.solution?.rootCause ?? "");
    setCorrectiveAction(prob.solution?.correctiveAction ?? "");
    setTargetDate(prob.solution?.targetDate ?? "2026-12-04");
    setCompletionDate(prob.solution?.completionDate ?? "2026-11-30");
    setSolutionStatus("Resolved");
  };

  const handleSaveSolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingProblem || !allowResolve) return;
    if (!rootCause.trim() || !correctiveAction.trim()) return;
    submitProblemSolution(
      resolvingProblem.id,
      {
        rootCause,
        correctiveAction,
        targetDate,
        completionDate:
          solutionStatus === "Resolved" ? completionDate : undefined,
      },
      solutionStatus
    );
    setResolvingProblem(null);
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {userDepts.length === 1 ? (
            <span className="rounded-md bg-[#0B1F3A] px-3 py-1 font-mono text-xs font-bold text-white">
              {userDepts[0]} — {DEPARTMENT_MAP[userDepts[0]]?.label}
            </span>
          ) : userDepts.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-bold text-[#0B1F3A]">
                My Departments:
              </span>
              {userDepts.map((d) => (
                <span
                  key={d}
                  className="rounded-md bg-[#0B1F3A] px-2.5 py-1 font-mono text-xs font-bold text-white"
                >
                  {d}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-base font-bold text-[#0B1F3A]">
              {isLeader ? "All Departments" : "Your Departments"} (
              {filteredProblems.length})
            </span>
          )}

          {isEngineer && (
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <Lock className="h-3.5 w-3.5" />
              Read-Only Access — Engineer
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problems..."
              className="w-44 rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0B1F3A]"
            />
          </div>

          {showDeptFilterDropdown && (
            <select
              value={deptFilter}
              onChange={(e) =>
                setDeptFilter(e.target.value as DepartmentCode | "ALL")
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
            >
              <option value="ALL">
                {isLeader ? "All Departments" : "All My Depts"}
              </option>
              {selectableDepts.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code}
                </option>
              ))}
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as ProblemStatus | "ALL")
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
          >
            <option value="ALL">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) =>
              setSeverityFilter(e.target.value as ProblemSeverity | "ALL")
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
          >
            <option value="ALL">All Levels</option>
            <option value="Critical">Critical</option>
            <option value="Major">Major</option>
            <option value="Minor">Minor</option>
          </select>

          {allowLog && (
            <button
              type="button"
              onClick={() => setShowLogModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#14335C]"
            >
              <Plus className="h-4 w-4" />
              Add Problem
            </button>
          )}
        </div>
      </div>

      {/* Problem List */}
      {filteredProblems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No problems found here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProblems.map((prob) => (
            <article
              key={prob.id}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#0B1F3A] px-2 py-0.5 font-mono text-xs font-bold text-white">
                      {prob.department}
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      {prob.code}
                    </span>
                    <SeverityBadge severity={prob.severity} />
                    <ProblemStatusBadge status={prob.status} />
                  </div>
                  <h3 className="text-base font-bold text-[#0B1F3A]">
                    {prob.title}
                  </h3>
                  <p className="text-sm text-slate-600">{prob.description}</p>
                  <div className="pt-1 text-xs text-slate-400">
                    {prob.areaOrLine} • Reported by {prob.reportedByName} (
                    {prob.reportedAt})
                  </div>
                </div>

                <div className="shrink-0">
                  {allowResolve ? (
                    <button
                      type="button"
                      onClick={() => openResolveModal(prob)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold ${
                        prob.status === "Resolved"
                          ? "border border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "bg-[#0B1F3A] text-white hover:bg-[#14335C]"
                      }`}
                    >
                      <Wrench className="h-4 w-4" />
                      {prob.solution ? "Edit Fix" : "Write Fix / Solution"}
                    </button>
                  ) : isEngineer ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                      <Eye className="h-3.5 w-3.5" />
                      Read-Only Access — Engineer
                    </span>
                  ) : null}
                </div>
              </div>

              <ProblemPhotoGallery photos={prob.photos} compact={true} />

              {prob.solution && (
                <div className="mt-3.5 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 text-sm text-slate-700">
                  <div className="flex flex-wrap justify-between gap-2 font-semibold text-emerald-900">
                    <span>Fix / Solution ({prob.status})</span>
                    <span className="text-xs font-normal">
                      By {prob.solution.submittedByName} • Target:{" "}
                      {prob.solution.targetDate}
                      {prob.solution.completionDate
                        ? ` • Fixed: ${prob.solution.completionDate}`
                        : ""}
                    </span>
                  </div>
                  <p className="mt-1">
                    <strong>Why it happened:</strong> {prob.solution.rootCause}
                  </p>
                  <p className="mt-0.5">
                    <strong>How we fixed it:</strong>{" "}
                    {prob.solution.correctiveAction}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Write Fix Modal */}
      {resolvingProblem && allowResolve && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setResolvingProblem(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold">
                Write Fix — {resolvingProblem.code}
              </h3>
              <button
                type="button"
                onClick={() => setResolvingProblem(null)}
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSolution} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Why did this happen? (Root Cause) *
                </label>
                <textarea
                  rows={2}
                  value={rootCause}
                  onChange={(e) => setRootCause(e.target.value)}
                  placeholder="Write the reason this happened..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  How did you fix it? (Solution) *
                </label>
                <textarea
                  rows={3}
                  value={correctiveAction}
                  onChange={(e) => setCorrectiveAction(e.target.value)}
                  placeholder="Write what you did to fix it..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={solutionStatus}
                    onChange={(e) =>
                      setSolutionStatus(
                        e.target.value as "Resolved" | "In Progress"
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm font-semibold"
                  >
                    <option value="Resolved">Resolved</option>
                    <option value="In Progress">In Progress</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Fixed Date
                  </label>
                  <input
                    type="date"
                    value={completionDate}
                    onChange={(e) => setCompletionDate(e.target.value)}
                    disabled={solutionStatus !== "Resolved"}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResolvingProblem(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Save Fix
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {allowLog && (
        <LogProblemModal
          isOpen={showLogModal}
          onClose={() => setShowLogModal(false)}
          defaultDepartment={deptFilter !== "ALL" ? deptFilter : "CC"}
        />
      )}
    </div>
  );
}
