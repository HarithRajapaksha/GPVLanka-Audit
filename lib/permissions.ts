import { AppView, DepartmentCode, User, UserRole } from "./types";

/**
 * Audit Chief, Audit HOD, and Audit Manager are treated 100% equally
 * with identical top-level super-admin permissions across the entire factory.
 */
export function isLeadershipRole(role: UserRole): boolean {
  return (
    role === "Audit Chief" ||
    role === "Audit HOD" ||
    role === "Audit Manager"
  );
}

export function isAuditorRole(role: UserRole): boolean {
  return role === "Auditor 1" || role === "Auditor 2";
}

export function isDepartmentUserRole(role: UserRole): boolean {
  return (
    role === "Department Head" ||
    role === "Department Manager" ||
    role === "Department Engineer"
  );
}

export function canViewAllDepartments(role: UserRole): boolean {
  return isLeadershipRole(role);
}

export function canManageSchedules(role: UserRole): boolean {
  return isLeadershipRole(role);
}

export function canManageChecklists(role: UserRole): boolean {
  return isLeadershipRole(role);
}

export function canManageUsers(role: UserRole): boolean {
  return isLeadershipRole(role);
}

export function canLogProblems(role: UserRole): boolean {
  return isLeadershipRole(role) || isAuditorRole(role);
}

export function canDirectLogInProblemsPortal(role: UserRole): boolean {
  return isLeadershipRole(role);
}

export function canSubmitSolution(role: UserRole): boolean {
  return (
    isLeadershipRole(role) ||
    role === "Department Head" ||
    role === "Department Manager"
  );
}

export function isReadOnlyEngineer(role: UserRole): boolean {
  return role === "Department Engineer";
}

export function requiresDepartment(role: UserRole): boolean {
  return isDepartmentUserRole(role);
}

export function canHaveMultipleDepartments(role: UserRole): boolean {
  return role === "Department Head";
}

export function getUserDepartments(
  user: Pick<User, "role" | "department" | "departments"> | null | undefined
): DepartmentCode[] {
  if (!user || !isDepartmentUserRole(user.role)) return [];
  if (user.departments && user.departments.length > 0) {
    return user.departments;
  }
  if (user.department) {
    return [user.department];
  }
  return [];
}

export function getAllowedViewsForRole(role: UserRole): AppView[] {
  if (isLeadershipRole(role)) {
    return [
      "dashboard",
      "schedule",
      "checklists",
      "auditor-workspace",
      "problems",
      "users",
    ];
  }
  if (isAuditorRole(role)) {
    return ["auditor-workspace", "problems"];
  }
  // Department Head, Manager, Engineer
  return ["problems"];
}

export function getDefaultViewForUser(user: User): AppView {
  if (isLeadershipRole(user.role)) return "dashboard";
  if (isAuditorRole(user.role)) return "auditor-workspace";
  return "problems";
}

export function getRoleTierLabel(role: UserRole): string {
  if (isLeadershipRole(role)) return "Audit Leadership (Equal Super-Admin)";
  if (isAuditorRole(role)) return "Field Audit Personnel";
  if (role === "Department Engineer") return "Department Read-Only Portal";
  return "Department Resolution Portal";
}
