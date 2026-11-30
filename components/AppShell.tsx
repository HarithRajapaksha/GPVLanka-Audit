"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogOut,
  Menu,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import {
  getAllowedViewsForRole,
  getDefaultViewForUser,
  isAuditorRole,
  isLeadershipRole,
  isReadOnlyEngineer,
} from "@/lib/permissions";
import { AppView, DepartmentCode } from "@/lib/types";
import { AuditorWorkspaceView } from "./AuditorWorkspaceView";
import { ChecklistManagerView } from "./ChecklistManagerView";
import { DashboardView } from "./DashboardView";
import { LoginScreen } from "./LoginScreen";
import { ProblemsPortalView } from "./ProblemsPortalView";
import { ScheduleManagerView } from "./ScheduleManagerView";
import { UserManagementView } from "./UserManagementView";

interface NavItemConfig {
  id: AppView;
  label: string;
  auditorLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "schedule", label: "Schedule", icon: CalendarDays },
  { id: "checklists", label: "Checklists", icon: ListChecks },
  {
    id: "auditor-workspace",
    label: "Audit Form",
    auditorLabel: "Run Audit",
    icon: ClipboardCheck,
  },
  { id: "problems", label: "Problems", icon: AlertCircle },
  { id: "users", label: "Users", icon: Users },
];

export function AppShell() {
  const {
    isHydrated,
    state,
    currentUser,
    toast,
    clearToast,
    logout,
    quickSwitchUser,
    resetDemoData,
  } = useAudit();

  const [activeView, setActiveView] = useState<AppView>("dashboard");
  const [problemsDeptFilter, setProblemsDeptFilter] = useState<
    DepartmentCode | "ALL"
  >("ALL");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const allowedViews = useMemo(
    () => (currentUser ? getAllowedViewsForRole(currentUser.role) : []),
    [currentUser]
  );

  const effectiveView: AppView = useMemo(() => {
    if (!currentUser) return "dashboard";
    if (allowedViews.includes(activeView)) return activeView;
    return getDefaultViewForUser(currentUser);
  }, [currentUser, allowedViews, activeView]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-xs font-medium text-slate-500">
        Loading GPV Lanka Audit Portal...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <LoginScreen />
        {toast && (
          <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4 text-sky-300" />
            <span>{toast.message}</span>
            <button type="button" onClick={clearToast} className="ml-1">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </>
    );
  }

  const isLeader = isLeadershipRole(currentUser.role);
  const isAud = isAuditorRole(currentUser.role);
  const isEngineer = isReadOnlyEngineer(currentUser.role);

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    allowedViews.includes(item.id)
  );
  const activeNavConfig =
    NAV_ITEMS.find((n) => n.id === effectiveView) ?? visibleNavItems[0];

  const getItemLabel = (item: NavItemConfig) =>
    isAud && item.auditorLabel ? item.auditorLabel : item.label;

  const leadershipUsers = state.users.filter((u) => isLeadershipRole(u.role));
  const auditorUsers = state.users.filter((u) => isAuditorRole(u.role));
  const deptUsers = state.users.filter((u) => Boolean(u.department));

  const handleSelectDeptFromDashboard = (dept: DepartmentCode) => {
    setProblemsDeptFilter(dept);
    setActiveView("problems");
  };

  const handleQuickSwitch = (userId: string) => {
    setProblemsDeptFilter("ALL");
    const target = state.users.find((u) => u.id === userId);
    if (target) {
      setActiveView(getDefaultViewForUser(target));
    }
    quickSwitchUser(userId);
  };

  const handleLogout = () => {
    setProblemsDeptFilter("ALL");
    setActiveView("dashboard");
    logout();
  };

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      {/* Slim Corporate Sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col bg-[#0B1F3A] text-white lg:flex">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
            <Factory className="h-4 w-4 text-sky-300" />
          </div>
          <div>
            <div className="text-xs font-bold tracking-wide">GPV LANKA</div>
            <div className="text-[10px] text-slate-300">Audit Portal</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-2.5">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = effectiveView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === "problems") setProblemsDeptFilter("ALL");
                  setActiveView(item.id);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? "bg-white/15 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-sky-300" />
                <span>{getItemLabel(item)}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 text-xs">
          <div className="mb-2 px-1">
            <div className="truncate font-semibold text-white">
              {currentUser.name}
            </div>
            <div className="text-[11px] text-slate-300">
              {currentUser.role}
              {currentUser.department ? ` • ${currentUser.department}` : ""}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-slate-950/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="flex w-56 flex-col bg-[#0B1F3A] text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <span className="text-xs font-bold">GPV LANKA</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-2.5">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = effectiveView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === "problems") setProblemsDeptFilter("ALL");
                      setActiveView(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                      active ? "bg-white/15 text-white" : "text-slate-300"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{getItemLabel(item)}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-300 p-1.5 text-slate-700 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <h1 className="text-base font-bold text-[#0B1F3A]">
                {activeNavConfig ? getItemLabel(activeNavConfig) : "Portal"}
              </h1>
              {isEngineer && (
                <span className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                  <Lock className="h-3 w-3" />
                  Read-Only Access — Engineer
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Quick Role Switcher"
                value={currentUser.id}
                onChange={(e) => handleQuickSwitch(e.target.value)}
                className="max-w-[220px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0B1F3A] outline-none focus:border-[#0B1F3A]"
              >
                <optgroup label="Audit Leadership (Equal Super-Admin)">
                  {leadershipUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.role} — {u.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Field Auditors">
                  {auditorUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.role} — {u.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Department Users (15 Depts)">
                  {deptUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.department} • {u.role.replace("Department ", "")} (
                      {u.username})
                    </option>
                  ))}
                </optgroup>
              </select>

              {confirmReset ? (
                <div className="flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2 py-1">
                  <span className="text-[11px] font-semibold text-rose-800">
                    Reset?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setConfirmReset(false);
                    }}
                    className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px]"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                  Reset Demo Data
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-4 sm:p-6">
          {effectiveView === "dashboard" && isLeader && (
            <DashboardView
              onNavigate={setActiveView}
              onSelectDeptForProblems={handleSelectDeptFromDashboard}
            />
          )}
          {effectiveView === "schedule" && isLeader && <ScheduleManagerView />}
          {effectiveView === "checklists" && isLeader && (
            <ChecklistManagerView />
          )}
          {effectiveView === "auditor-workspace" && (isAud || isLeader) && (
            <AuditorWorkspaceView />
          )}
          {effectiveView === "problems" && (
            <ProblemsPortalView
              key={`${currentUser.id}-${problemsDeptFilter}`}
              initialDepartmentFilter={problemsDeptFilter}
            />
          )}
          {effectiveView === "users" && isLeader && <UserManagementView />}
        </main>
      </div>

      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 flex max-w-md items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold shadow-lg ${
            toast.type === "error"
              ? "bg-rose-900 text-rose-50"
              : "bg-[#0B1F3A] text-white"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={clearToast}
            className="ml-2 text-slate-300 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
