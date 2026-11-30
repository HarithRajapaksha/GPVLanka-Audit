"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Factory, KeyRound } from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { DEPARTMENT_CODES } from "@/lib/constants";
import { DepartmentCode, DepartmentRole } from "@/lib/types";

const QUICK_ACCOUNTS = [
  { label: "Audit Chief", username: "chief", tag: "Leadership" },
  { label: "Audit HOD", username: "hod", tag: "Leadership" },
  { label: "Audit Manager", username: "auditmgr", tag: "Leadership" },
  { label: "Auditor 1", username: "auditor1", tag: "Auditor" },
  { label: "Auditor 2", username: "auditor2", tag: "Auditor" },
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
      setError(res.error ?? "Invalid credentials.");
    } else {
      setError(null);
    }
  };

  const quickFill = (uname: string, signInNow = false) => {
    setUsername(uname);
    setPassword("1234");
    setError(null);
    if (signInNow) {
      const res = login(uname, "1234");
      if (!res.ok) setError(res.error ?? "Sign in failed.");
    }
  };

  const handleDeptQuickFill = (signInNow: boolean) => {
    const found = state.users.find(
      (u) => u.department === selectedDept && u.role === selectedDeptRole
    );
    if (found) {
      setUsername(found.username);
      setPassword(found.password);
      setError(null);
      if (signInNow) {
        login(found.username, found.password);
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-4 text-slate-900">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Clean Corporate Header */}
        <div className="flex items-center justify-between bg-[#0B1F3A] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
              <Factory className="h-5 w-5 text-sky-300" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wide">
                GPV LANKA (PVT) LTD
              </h1>
              <p className="text-xs text-slate-300">
                Internal Audit Management System
              </p>
            </div>
          </div>
          <span className="rounded bg-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-200">
            Demo Pass: 1234
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-12 md:divide-x md:divide-y-0">
          {/* Left: Simple Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 p-6 md:col-span-6">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">Sign In</h2>
              <p className="text-xs text-slate-500">
                Enter your username and password or pick a demo account.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="login-username"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0B1F3A]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm outline-none focus:border-[#0B1F3A]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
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
              <KeyRound className="h-4 w-4" />
              Sign In
            </button>
          </form>

          {/* Right: Clean Compact Demo Accounts */}
          <div className="space-y-4 bg-slate-50/60 p-6 md:col-span-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Demo Accounts (1-Click Enter)
              </h3>
              <div className="mt-2.5 space-y-1.5">
                {QUICK_ACCOUNTS.map((acc) => (
                  <div
                    key={acc.username}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">
                        {acc.label}
                      </span>
                      <span className="ml-2 font-mono text-[11px] text-slate-400">
                        {acc.username}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => quickFill(acc.username, false)}
                        className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Fill
                      </button>
                      <button
                        type="button"
                        onClick={() => quickFill(acc.username, true)}
                        className="rounded bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#14335C]"
                      >
                        Enter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Department Login (15 Depts)
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <select
                  value={selectedDept}
                  onChange={(e) =>
                    setSelectedDept(e.target.value as DepartmentCode)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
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
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                >
                  <option value="Department Head">Head</option>
                  <option value="Department Manager">Manager</option>
                  <option value="Department Engineer">Engineer (RO)</option>
                </select>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleDeptQuickFill(false)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Fill Credentials
                </button>
                <button
                  type="button"
                  onClick={() => handleDeptQuickFill(true)}
                  className="flex-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-900"
                >
                  Enter Dept Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
