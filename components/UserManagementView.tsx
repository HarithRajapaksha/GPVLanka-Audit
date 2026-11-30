"use client";

import React, { useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { ALL_USER_ROLES, DEPARTMENTS } from "@/lib/constants";
import { requiresDepartment } from "@/lib/permissions";
import { DepartmentCode, User, UserRole } from "@/lib/types";

export function UserManagementView() {
  const {
    state,
    currentUser,
    createUser,
    resetUserPassword,
    deleteUser,
    showToast,
  } = useAudit();

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [deptFilter, setDeptFilter] = useState<DepartmentCode | "ALL">("ALL");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("1234");
  const [newRole, setNewRole] = useState<UserRole>("Department Head");
  const [newDept, setNewDept] = useState<DepartmentCode>("CC");
  const [newEpf, setNewEpf] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    return state.users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (deptFilter !== "ALL" && u.department !== deptFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${u.name} ${u.username} ${u.role} ${
          u.department ?? ""
        } ${u.epfNumber ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.users, roleFilter, deptFilter, searchQuery]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createUser({
      name: newName,
      username: newUsername,
      password: newPassword,
      role: newRole,
      department: requiresDepartment(newRole) ? newDept : undefined,
      epfNumber: newEpf || undefined,
    });
    if (!res.ok) {
      setCreateError(res.error ?? "Failed to create user.");
      return;
    }
    setCreateError(null);
    setNewName("");
    setNewUsername("");
    setNewPassword("1234");
    setNewEpf("");
    setShowCreateModal(false);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || !resetPasswordValue.trim()) return;
    resetUserPassword(resetTarget.id, resetPasswordValue.trim());
    setResetTarget(null);
    setResetPasswordValue("");
  };

  const handleDeleteConfirm = (userId: string) => {
    const res = deleteUser(userId);
    if (!res.ok && res.error) showToast(res.error, "error");
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-4">
      {/* Compact Header & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[#0B1F3A]">
            Accounts ({filteredUsers.length})
          </span>

          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or username..."
              className="w-48 rounded-lg border border-slate-300 py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-[#0B1F3A]"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | "ALL")}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
          >
            <option value="ALL">All Roles</option>
            {ALL_USER_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <select
            value={deptFilter}
            onChange={(e) =>
              setDeptFilter(e.target.value as DepartmentCode | "ALL")
            }
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
          >
            <option value="ALL">All Depts</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.code} value={d.code}>
                {d.code}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setCreateError(null);
            setShowCreateModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#14335C]"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Create Login
        </button>
      </div>

      {/* Clean Users Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Username</th>
                <th className="px-4 py-2.5">Password</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Department</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => {
                const isSelf = user.id === currentUser?.id;
                const isRevealed = Boolean(revealedIds[user.id]);
                return (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {user.name}
                      {isSelf && (
                        <span className="ml-1.5 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                          YOU
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-[#0B1F3A]">
                      {user.username}
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => ({
                            ...prev,
                            [user.id]: !prev[user.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-slate-600 hover:text-slate-900"
                      >
                        <span>{isRevealed ? user.password : "••••"}</span>
                        {isRevealed ? (
                          <EyeOff className="h-3 w-3" />
                        ) : (
                          <Eye className="h-3 w-3" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">{user.role}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-600">
                      {user.department ?? "All"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(user);
                            setResetPasswordValue("");
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <KeyRound className="h-3 w-3" />
                          Reset
                        </button>

                        {confirmDeleteId === user.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteConfirm(user.id)}
                              className="rounded bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded border border-slate-200 px-2 py-1 text-[11px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setConfirmDeleteId(user.id)}
                            className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-3 text-white">
              <h3 className="text-sm font-semibold">Create User Login</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 p-5">
              {createError && (
                <div className="rounded bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {createError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  required
                />
                <input
                  type="text"
                  value={newEpf}
                  onChange={(e) => setNewEpf(e.target.value)}
                  placeholder="EPF #"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Username *"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                  required
                />
                <input
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Password *"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                >
                  {ALL_USER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>

                {requiresDepartment(newRole) && (
                  <select
                    value={newDept}
                    onChange={(e) =>
                      setNewDept(e.target.value as DepartmentCode)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.code}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1F3A] px-4 py-1.5 text-xs font-semibold text-white"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setResetTarget(null)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-3 text-white">
              <h3 className="text-sm font-semibold">
                Reset Password — {resetTarget.username}
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleResetSubmit} className="space-y-3 p-5">
              <input
                type="text"
                value={resetPasswordValue}
                onChange={(e) => setResetPasswordValue(e.target.value)}
                placeholder="New password"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1F3A] px-4 py-1.5 text-xs font-semibold text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
