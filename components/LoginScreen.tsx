"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Factory, LogIn } from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { DEPARTMENT_CODES } from "@/lib/constants";
import { getUserDepartments } from "@/lib/permissions";
import { DepartmentCode, DepartmentRole } from "@/lib/types";

const QUICK_LOGINS = [
  { label: "Audit Chief", username: "chief", hint: "Full Access" },
  { label: "Audit HOD", username: "hod", hint: "Full Access" },
  { label: "Audit Manager", username: "auditmgr", hint: "Full Access" },
  { label: "Auditor 1", username: "auditor1", hint: "Field Audit" },
  { label: "Auditor 2", username: "auditor2", hint: "Field Audit" },
  { label: "Multi-Dept HOD", username: "pcba_hod", hint: "CC, SMT, THT" },
];

export function LoginScreen() {
  const { login, state } = useAudit();
  const [username, setUsername] = useState("chief");
  const [password, setPassword] = useState("1234");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState<DepartmentCode>("CC");
  const [selectedDeptRole, setSelectedDeptRole] =
    useState<DepartmentRole>("Department Head");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(username, password);
    if (!res.ok) {
      setError(res.error ?? "Wrong username or password.");
    } else {
      setError(null);
    }
  };

  const quickEnter = (uname: string) => {
    setUsername(uname);
    setPassword("1234");
    setError(null);
    const res = login(uname, "1234");
    if (!res.ok) setError(res.error ?? "Could not sign in.");
  };

  const enterDepartment = () => {
    const exactMatch = state.users.find(
      (u) =>
        u.role === selectedDeptRole &&
        u.department === selectedDept &&
        getUserDepartments(u).length <= 1
    );
    const found =
      exactMatch ??
      state.users.find(
        (u) =>
          u.role === selectedDeptRole &&
          getUserDepartments(u).includes(selectedDept)
      );
    if (found) {
      setUsername(found.username);
      setPassword(found.password);
      setError(null);
      login(found.username, found.password);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-slate-900">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Simple Header */}
        <div className="flex items-center justify-between bg-[#0B1F3A] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
              <Factory className="h-5 w-5 text-sky-300" />
            </div>
            <div>
              <h1 className="text-base font-bold">GPV Lanka — Audit System</h1>
              <p className="text-xs text-slate-300">
                Sign in with your account or pick a demo role
              </p>
            </div>
          </div>
          <span className="rounded-md bg-white/10 px-3 py-1 font-mono text-xs text-slate-200">
            Password: 1234
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-12 md:divide-x md:divide-y-0">
          {/* Left: Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 p-6 md:col-span-6">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">Sign In</h2>
              <p className="text-sm text-slate-500">
                Type your username and password below.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="login-username"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B1F3A]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#0B1F3A]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Show or hide password"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14335C]"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
          </form>

          {/* Right: 1-Click Demo Login */}
          <div className="space-y-4 bg-slate-50 p-6 md:col-span-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                1-Click Demo Login
              </h3>
              <div className="mt-2.5 space-y-2">
                {QUICK_LOGINS.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => quickEnter(acc.username)}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left transition hover:border-[#0B1F3A] hover:bg-slate-50"
                  >
                    <div>
                      <span className="text-sm font-semibold text-[#0B1F3A]">
                        {acc.label}
                      </span>
                      <span className="ml-2 font-mono text-xs text-slate-400">
                        ({acc.username})
                      </span>
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {acc.hint} →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Open a Department Account
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <select
                  value={selectedDept}
                  onChange={(e) =>
                    setSelectedDept(e.target.value as DepartmentCode)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                >
                  {DEPARTMENT_CODES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedDeptRole}
                  onChange={(e) =>
                    setSelectedDeptRole(e.target.value as DepartmentRole)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                >
                  <option value="Department Head">Head</option>
                  <option value="Department Manager">Manager</option>
                  <option value="Department Engineer">Engineer (View Only)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={enterDepartment}
                className="mt-2.5 w-full rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
              >
                Open {selectedDept} Portal →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
