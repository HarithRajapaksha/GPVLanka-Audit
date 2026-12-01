"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { ALL_USER_ROLES, DEPARTMENTS, DEPARTMENT_CODES } from "@/lib/constants";
import {
  canHaveMultipleDepartments,
  getUserDepartments,
  isLeadershipRole,
  requiresDepartment,
} from "@/lib/permissions";
import { DepartmentCode, User, UserRole } from "@/lib/types";

function DepartmentMultiSelect({
  selected,
  onChange,
}: {
  selected: DepartmentCode[];
  onChange: (next: DepartmentCode[]) => void;
}) {
  const toggleDept = (code: DepartmentCode) => {
    if (selected.includes(code)) {
      onChange(selected.filter((d) => d !== code));
    } else {
      onChange([...selected, code]);
    }
  };

  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-700">
          Pick 1 or more departments ({selected.length} selected)
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange([...DEPARTMENT_CODES])}
            className="font-semibold text-[#0B1F3A] hover:underline"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-slate-500 hover:underline"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
        {DEPARTMENT_CODES.map((code) => {
          const checked = selected.includes(code);
          return (
            <label
              key={code}
              className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-semibold transition ${
                checked
                  ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleDept(code)}
                className="sr-only"
              />
              <span className="truncate font-mono">{code}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export function UserManagementView() {
  const {
    state,
    currentUser,
    createUser,
    updateUserDepartments,
    resetUserPassword,
    deleteUser,
    showToast,
  } = useAudit();

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [deptFilter, setDeptFilter] = useState<DepartmentCode | "ALL">("ALL");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Create User Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("1234");
  const [newRole, setNewRole] = useState<UserRole>("Department Head");
  const [newDept, setNewDept] = useState<DepartmentCode>("CC");
  const [newMultiDepts, setNewMultiDepts] = useState<DepartmentCode[]>(["CC"]);
  const [newEpf, setNewEpf] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit Assigned Departments Modal
  const [deptEditUser, setDeptEditUser] = useState<User | null>(null);
  const [deptEditList, setDeptEditList] = useState<DepartmentCode[]>([]);

  // Change Password Modal
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    return state.users.filter((u) => {
      const userDepts = getUserDepartments(u);
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (deptFilter !== "ALL" && !userDepts.includes(deptFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${u.name} ${u.username} ${u.role} ${userDepts.join(
          " "
        )} ${u.epfNumber ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.users, roleFilter, deptFilter, searchQuery]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (canHaveMultipleDepartments(newRole) && newMultiDepts.length === 0) {
      setCreateError("Please select at least 1 department for this HOD.");
      return;
    }

    const res = createUser({
      name: newName,
      username: newUsername,
      password: newPassword,
      role: newRole,
      department: requiresDepartment(newRole)
        ? canHaveMultipleDepartments(newRole)
          ? newMultiDepts[0]
          : newDept
        : undefined,
      departments: canHaveMultipleDepartments(newRole)
        ? newMultiDepts
        : requiresDepartment(newRole)
          ? [newDept]
          : undefined,
      epfNumber: newEpf || undefined,
    });

    if (!res.ok) {
      setCreateError(res.error ?? "Could not create user.");
      return;
    }

    setCreateError(null);
    setNewName("");
    setNewUsername("");
    setNewPassword("1234");
    setNewEpf("");
    setNewMultiDepts(["CC"]);
    setShowCreateModal(false);
  };

  const openDeptEditor = (user: User) => {
    setDeptEditUser(user);
    setDeptEditList(getUserDepartments(user));
  };

  const handleSaveDepts = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptEditUser) return;
    if (deptEditList.length === 0) {
      showToast("Please select at least 1 department.", "error");
      return;
    }
    updateUserDepartments(deptEditUser.id, deptEditList);
    setDeptEditUser(null);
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
      {/* Top Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-bold text-[#0B1F3A]">
            Users ({filteredUsers.length})
          </span>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or username..."
              className="w-52 rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0B1F3A]"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | "ALL")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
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
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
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
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14335C]"
        >
          <UserPlus className="h-4 w-4" />
          New User
        </button>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Password</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Departments</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => {
                const isSelf = user.id === currentUser?.id;
                const isRevealed = Boolean(revealedIds[user.id]);
                const userDepts = getUserDepartments(user);

                return (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {user.name}
                      {isSelf && (
                        <span className="ml-2 rounded bg-sky-100 px-1.5 py-0.5 text-[11px] font-bold text-sky-800">
                          YOU
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0B1F3A]">
                      {user.username}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => ({
                            ...prev,
                            [user.id]: !prev[user.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 hover:text-slate-900"
                      >
                        <span>{isRevealed ? user.password : "••••"}</span>
                        {isRevealed ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{user.role}</td>
                    <td className="px-4 py-3">
                      {userDepts.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {userDepts.map((d) => (
                            <span
                              key={d}
                              className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-[#0B1F3A]"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          All 15 Depts
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {requiresDepartment(user.role) && (
                          <button
                            type="button"
                            onClick={() => openDeptEditor(user)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Building2 className="h-3.5 w-3.5" />
                            Assign Depts
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(user);
                            setResetPasswordValue("");
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Password
                        </button>

                        {confirmDeleteId === user.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteConfirm(user.id)}
                              className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setConfirmDeleteId(user.id)}
                            className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                            title="Delete user"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
            className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold">Add New User</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreateSubmit}
              className="space-y-3.5 overflow-y-auto p-5"
            >
              {createError && (
                <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {createError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  value={newEpf}
                  onChange={(e) => setNewEpf(e.target.value)}
                  placeholder="EPF # (optional)"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Username *"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                  required
                />
                <input
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Password *"
                  className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Role *
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  {ALL_USER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                      {role === "Department Head"
                        ? " (HOD — Can assign multiple departments)"
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              {isLeadershipRole(newRole) && (
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  {newRole} automatically has full access to all 15 departments.
                </p>
              )}

              {canHaveMultipleDepartments(newRole) && (
                <DepartmentMultiSelect
                  selected={newMultiDepts}
                  onChange={setNewMultiDepts}
                />
              )}

              {requiresDepartment(newRole) &&
                !canHaveMultipleDepartments(newRole) && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Department *
                    </label>
                    <select
                      value={newDept}
                      onChange={(e) =>
                        setNewDept(e.target.value as DepartmentCode)
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d.code} value={d.code}>
                          {d.code} — {d.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign / Edit Departments Modal */}
      {deptEditUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setDeptEditUser(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold">
                Assign Departments — {deptEditUser.name}
              </h3>
              <button
                type="button"
                onClick={() => setDeptEditUser(null)}
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDepts} className="space-y-4 p-5">
              {canHaveMultipleDepartments(deptEditUser.role) ? (
                <DepartmentMultiSelect
                  selected={deptEditList}
                  onChange={setDeptEditList}
                />
              ) : (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={deptEditList[0] ?? "CC"}
                    onChange={(e) =>
                      setDeptEditList([e.target.value as DepartmentCode])
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.code} — {d.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeptEditUser(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white"
                >
                  Save Departments
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setResetTarget(null)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-3.5 text-white">
              <h3 className="text-sm font-semibold">
                Change Password — {resetTarget.username}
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
                placeholder="Type new password"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white"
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
