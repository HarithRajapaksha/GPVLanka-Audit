"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { STORAGE_KEY } from "@/lib/constants";
import { generateRandomWeeklySchedule } from "@/lib/scheduler";
import { createInitialSeedState } from "@/lib/seed";
import {
  AuditInspectionRecord,
  AuditProblem,
  AuditSystemState,
  ChecklistQuestion,
  DepartmentCode,
  MonthKey,
  ProblemSeverity,
  ProblemStatus,
  ProblemPhoto,
  ReferenceImage,
  User,
  UserRole,
  WeeklyScheduleSlot,
  YearlyPlanCell,
  YearlyPlanRow,
} from "@/lib/types";

const SESSION_KEY = `${STORAGE_KEY}_session_user_id`;

interface StoreSnapshot {
  state: AuditSystemState;
  currentUserId: string | null;
}

const SERVER_SNAPSHOT: StoreSnapshot = {
  state: createInitialSeedState(),
  currentUserId: null,
};

let clientSnapshotCache: StoreSnapshot | null = null;
const storeListeners = new Set<() => void>();

function readSnapshotFromLocalStorage(): StoreSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  let loadedState = createInitialSeedState();
  let loadedUserId: string | null = null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuditSystemState;
      if (parsed && Array.isArray(parsed.users) && parsed.checklists) {
        loadedState = parsed;
      }
    }
    loadedUserId = window.localStorage.getItem(SESSION_KEY);
  } catch {
    // Fallback cleanly to initial seed state
  }
  return { state: loadedState, currentUserId: loadedUserId };
}

function getClientSnapshot(): StoreSnapshot {
  if (!clientSnapshotCache) {
    clientSnapshotCache = readSnapshotFromLocalStorage();
  }
  return clientSnapshotCache;
}

function getServerSnapshot(): StoreSnapshot {
  return SERVER_SNAPSHOT;
}

function notifyStoreListeners() {
  for (const listener of storeListeners) {
    listener();
  }
}

function subscribeStore(listener: () => void): () => void {
  storeListeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === SESSION_KEY || e.key === null) {
      clientSnapshotCache = readSnapshotFromLocalStorage();
      notifyStoreListeners();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    storeListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function updateStore(
  updater: (prev: StoreSnapshot) => StoreSnapshot
): void {
  const prev = getClientSnapshot();
  const next = updater(prev);
  clientSnapshotCache = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next.state));
      if (next.currentUserId) {
        window.localStorage.setItem(SESSION_KEY, next.currentUserId);
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore quota errors gracefully
    }
  }
  notifyStoreListeners();
}

const emptySubscribe = () => () => {};

interface ToastNotice {
  id: string;
  type: "success" | "info" | "error";
  message: string;
}

interface AuditContextValue {
  isHydrated: boolean;
  state: AuditSystemState;
  currentUser: User | null;
  toast: ToastNotice | null;
  showToast: (message: string, type?: ToastNotice["type"]) => void;
  clearToast: () => void;

  // Auth & Demo Switch
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  quickSwitchUser: (userId: string) => void;
  resetDemoData: () => void;

  // User CRUD
  createUser: (input: {
    name: string;
    username: string;
    password: string;
    role: UserRole;
    department?: DepartmentCode;
    departments?: DepartmentCode[];
    epfNumber?: string;
  }) => { ok: boolean; error?: string };
  updateUserDepartments: (userId: string, departments: DepartmentCode[]) => void;
  resetUserPassword: (userId: string, newPassword: string) => void;
  deleteUser: (userId: string) => { ok: boolean; error?: string };

  // Schedules
  randomizeWeekSchedule: (weekKey: string) => void;
  updateWeeklySlot: (
    slotId: string,
    patch: Partial<Pick<WeeklyScheduleSlot, "department" | "status" | "notes">>
  ) => void;
  replaceWeekSlots: (weekKey: string, newSlots: WeeklyScheduleSlot[]) => void;
  updateYearlyCell: (
    department: DepartmentCode,
    month: MonthKey,
    patch: Partial<YearlyPlanCell>
  ) => void;
  replaceYearlyPlan: (rows: YearlyPlanRow[]) => void;

  // Checklists & Reference Images
  updateChecklistMeta: (
    department: DepartmentCode,
    formCode: string,
    formVersion: string
  ) => void;
  addChecklistQuestion: (
    department: DepartmentCode,
    question: Omit<ChecklistQuestion, "id">
  ) => void;
  updateChecklistQuestion: (
    department: DepartmentCode,
    questionId: string,
    patch: Partial<Omit<ChecklistQuestion, "id">>
  ) => void;
  deleteChecklistQuestion: (department: DepartmentCode, questionId: string) => void;
  addReferenceImage: (
    department: DepartmentCode,
    image: Omit<ReferenceImage, "id" | "uploadedAt">
  ) => { ok: boolean; error?: string };
  updateReferenceImage: (
    department: DepartmentCode,
    imageId: string,
    patch: Partial<Pick<ReferenceImage, "title" | "caption" | "url">>
  ) => void;
  deleteReferenceImage: (department: DepartmentCode, imageId: string) => void;

  // Inspections & Problems
  submitAuditInspection: (
    record: Omit<AuditInspectionRecord, "id" | "submittedAt">
  ) => AuditInspectionRecord;
  createAuditProblem: (input: {
    department: DepartmentCode;
    title: string;
    description: string;
    severity: ProblemSeverity;
    areaOrLine: string;
    linkedQuestionCode?: string;
    itemCode?: string;
    photos?: ProblemPhoto[];
  }) => AuditProblem | null;
  submitProblemSolution: (
    problemId: string,
    input: {
      rootCause: string;
      correctiveAction: string;
      targetDate: string;
      completionDate?: string;
    },
    nextStatus: Extract<ProblemStatus, "In Progress" | "Resolved">
  ) => void;
}

const AuditContext = createContext<AuditContextValue | null>(null);

function formatLocalTimestamp(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatLocalDate(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}`;
}

export function AuditProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const snapshot = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const { state, currentUserId } = snapshot;
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastNotice["type"] = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToast({ id, message, type });
    },
    []
  );

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) ?? null,
    [state.users, currentUserId]
  );

  const setState = useCallback(
    (updater: (prev: AuditSystemState) => AuditSystemState) => {
      updateStore((prev) => ({
        ...prev,
        state: updater(prev.state),
      }));
    },
    []
  );

  const login = useCallback(
    (username: string, password: string) => {
      const normalized = username.trim().toLowerCase();
      const found = state.users.find(
        (u) => u.username.toLowerCase() === normalized
      );
      if (!found) {
        return { ok: false, error: "Username not found in GPV directory." };
      }
      if (found.password !== password) {
        return { ok: false, error: "Invalid password. Please try again." };
      }
      updateStore((prev) => ({ ...prev, currentUserId: found.id }));
      showToast(`Signed in as ${found.name} (${found.role})`, "info");
      return { ok: true };
    },
    [state.users, showToast]
  );

  const logout = useCallback(() => {
    updateStore((prev) => ({ ...prev, currentUserId: null }));
    showToast("Signed out of GPV Audit Portal.", "info");
  }, [showToast]);

  const quickSwitchUser = useCallback(
    (userId: string) => {
      const target = state.users.find((u) => u.id === userId);
      if (!target) return;
      updateStore((prev) => ({ ...prev, currentUserId: target.id }));
      showToast(
        `Switched active demo role to ${target.name} (${target.role}${
          target.department ? ` • ${target.department}` : ""
        })`,
        "info"
      );
    },
    [state.users, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSeedState();
    updateStore((prev) => ({
      state: fresh,
      currentUserId:
        prev.currentUserId &&
        fresh.users.some((u) => u.id === prev.currentUserId)
          ? prev.currentUserId
          : "usr-chief",
    }));
    showToast("All demo data reset to initial GPV Lanka baseline.", "info");
  }, [showToast]);

  const createUser = useCallback(
    (input: {
      name: string;
      username: string;
      password: string;
      role: UserRole;
      department?: DepartmentCode;
      departments?: DepartmentCode[];
      epfNumber?: string;
    }) => {
      const cleanUsername = input.username.trim().toLowerCase();
      if (!cleanUsername || !input.name.trim() || !input.password.trim()) {
        return { ok: false, error: "Full name, username, and password are required." };
      }
      const duplicate = state.users.some(
        (u) => u.username.toLowerCase() === cleanUsername
      );
      if (duplicate) {
        return { ok: false, error: `Username "${cleanUsername}" already exists.` };
      }

      const assignedDepts =
        input.departments && input.departments.length > 0
          ? Array.from(new Set(input.departments))
          : input.department
            ? [input.department]
            : undefined;

      const newUser: User = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: input.name.trim(),
        username: cleanUsername,
        password: input.password,
        role: input.role,
        department: assignedDepts?.[0],
        departments: assignedDepts,
        epfNumber: input.epfNumber?.trim() || undefined,
        createdAt: formatLocalDate(),
      };

      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
      }));
      showToast(`Created user login "${newUser.username}" (${newUser.role}).`);
      return { ok: true };
    },
    [state.users, setState, showToast]
  );

  const updateUserDepartments = useCallback(
    (userId: string, departments: DepartmentCode[]) => {
      const uniqueDepts = Array.from(new Set(departments));
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId
            ? {
                ...u,
                department: uniqueDepts[0],
                departments: uniqueDepts,
              }
            : u
        ),
      }));
      showToast(
        `Updated assigned departments (${uniqueDepts.join(", ") || "None"}).`
      );
    },
    [setState, showToast]
  );

  const resetUserPassword = useCallback(
    (userId: string, newPassword: string) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, password: newPassword } : u
        ),
      }));
      showToast("User password updated successfully.");
    },
    [setState, showToast]
  );

  const deleteUser = useCallback(
    (userId: string) => {
      if (userId === currentUserId) {
        return {
          ok: false,
          error: "You cannot delete the currently signed-in account.",
        };
      }
      const target = state.users.find((u) => u.id === userId);
      if (!target) {
        return { ok: false, error: "User not found." };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
      }));
      showToast(`Deleted user account "${target.username}".`, "info");
      return { ok: true };
    },
    [currentUserId, state.users, setState, showToast]
  );

  const randomizeWeekSchedule = useCallback(
    (weekKey: string) => {
      setState((prev) => {
        const otherSlots = prev.weeklySchedules.filter(
          (s) => s.weekKey !== weekKey
        );
        const generated = generateRandomWeeklySchedule(weekKey, otherSlots);
        return {
          ...prev,
          weeklySchedules: [...otherSlots, ...generated],
        };
      });
      showToast(
        `Generated fair non-overlapping Mon–Sat 1-to-1 schedule for ${weekKey}.`
      );
    },
    [setState, showToast]
  );

  const updateWeeklySlot = useCallback(
    (
      slotId: string,
      patch: Partial<Pick<WeeklyScheduleSlot, "department" | "status" | "notes">>
    ) => {
      setState((prev) => ({
        ...prev,
        weeklySchedules: prev.weeklySchedules.map((s) =>
          s.id === slotId ? { ...s, ...patch } : s
        ),
      }));
      showToast("Weekly schedule slot updated.");
    },
    [setState, showToast]
  );

  const replaceWeekSlots = useCallback(
    (weekKey: string, newSlots: WeeklyScheduleSlot[]) => {
      setState((prev) => ({
        ...prev,
        weeklySchedules: [
          ...prev.weeklySchedules.filter((s) => s.weekKey !== weekKey),
          ...newSlots,
        ],
      }));
      showToast(`Imported ${newSlots.length} weekly slots into ${weekKey}.`);
    },
    [setState, showToast]
  );

  const updateYearlyCell = useCallback(
    (
      department: DepartmentCode,
      month: MonthKey,
      patch: Partial<YearlyPlanCell>
    ) => {
      setState((prev) => ({
        ...prev,
        yearlyPlan: prev.yearlyPlan.map((row) =>
          row.department === department
            ? {
                ...row,
                months: {
                  ...row.months,
                  [month]: {
                    ...row.months[month],
                    ...patch,
                  },
                },
              }
            : row
        ),
      }));
    },
    [setState]
  );

  const replaceYearlyPlan = useCallback(
    (rows: YearlyPlanRow[]) => {
      setState((prev) => ({
        ...prev,
        yearlyPlan: rows,
      }));
      showToast("Yearly Audit Plan updated from Excel workbook.");
    },
    [setState, showToast]
  );

  const updateChecklistMeta = useCallback(
    (department: DepartmentCode, formCode: string, formVersion: string) => {
      setState((prev) => ({
        ...prev,
        checklists: {
          ...prev.checklists,
          [department]: {
            ...prev.checklists[department],
            formCode,
            formVersion,
            updatedAt: formatLocalDate(),
          },
        },
      }));
      showToast(`Updated form metadata for ${department}.`);
    },
    [setState, showToast]
  );

  const addChecklistQuestion = useCallback(
    (department: DepartmentCode, question: Omit<ChecklistQuestion, "id">) => {
      const id = `${department.toLowerCase()}-q-${Date.now()}`;
      setState((prev) => {
        const current = prev.checklists[department];
        return {
          ...prev,
          checklists: {
            ...prev.checklists,
            [department]: {
              ...current,
              questions: [...current.questions, { ...question, id }],
              updatedAt: formatLocalDate(),
            },
          },
        };
      });
      showToast(`Added checklist item "${question.code}" to ${department}.`);
    },
    [setState, showToast]
  );

  const updateChecklistQuestion = useCallback(
    (
      department: DepartmentCode,
      questionId: string,
      patch: Partial<Omit<ChecklistQuestion, "id">>
    ) => {
      setState((prev) => {
        const current = prev.checklists[department];
        return {
          ...prev,
          checklists: {
            ...prev.checklists,
            [department]: {
              ...current,
              questions: current.questions.map((q) =>
                q.id === questionId ? { ...q, ...patch } : q
              ),
              updatedAt: formatLocalDate(),
            },
          },
        };
      });
      showToast(`Updated checklist item in ${department}.`);
    },
    [setState, showToast]
  );

  const deleteChecklistQuestion = useCallback(
    (department: DepartmentCode, questionId: string) => {
      setState((prev) => {
        const current = prev.checklists[department];
        return {
          ...prev,
          checklists: {
            ...prev.checklists,
            [department]: {
              ...current,
              questions: current.questions.filter((q) => q.id !== questionId),
              updatedAt: formatLocalDate(),
            },
          },
        };
      });
      showToast(`Removed checklist question from ${department}.`, "info");
    },
    [setState, showToast]
  );

  const addReferenceImage = useCallback(
    (
      department: DepartmentCode,
      image: Omit<ReferenceImage, "id" | "uploadedAt">
    ) => {
      const currentImages = state.checklists[department].referenceImages;
      if (currentImages.length >= 2) {
        return {
          ok: false,
          error: "Maximum of 2 reference images allowed per department.",
        };
      }
      const newImage: ReferenceImage = {
        ...image,
        id: `ref-${department}-${Date.now()}`,
        uploadedAt: formatLocalDate(),
      };
      setState((prev) => {
        const current = prev.checklists[department];
        return {
          ...prev,
          checklists: {
            ...prev.checklists,
            [department]: {
              ...current,
              referenceImages: [...current.referenceImages, newImage],
              updatedAt: formatLocalDate(),
            },
          },
        };
      });
      showToast(`Attached reference image to ${department}.`);
      return { ok: true };
    },
    [state.checklists, setState, showToast]
  );

  const updateReferenceImage = useCallback(
    (
      department: DepartmentCode,
      imageId: string,
      patch: Partial<Pick<ReferenceImage, "title" | "caption" | "url">>
    ) => {
      setState((prev) => {
        const current = prev.checklists[department];
        return {
          ...prev,
          checklists: {
            ...prev.checklists,
            [department]: {
              ...current,
              referenceImages: current.referenceImages.map((img) =>
                img.id === imageId ? { ...img, ...patch } : img
              ),
              updatedAt: formatLocalDate(),
            },
          },
        };
      });
      showToast(`Updated reference image for ${department}.`);
    },
    [setState, showToast]
  );

  const deleteReferenceImage = useCallback(
    (department: DepartmentCode, imageId: string) => {
      setState((prev) => {
        const current = prev.checklists[department];
        return {
          ...prev,
          checklists: {
            ...prev.checklists,
            [department]: {
              ...current,
              referenceImages: current.referenceImages.filter(
                (img) => img.id !== imageId
              ),
              updatedAt: formatLocalDate(),
            },
          },
        };
      });
      showToast(`Removed reference image from ${department}.`, "info");
    },
    [setState, showToast]
  );

  const submitAuditInspection = useCallback(
    (record: Omit<AuditInspectionRecord, "id" | "submittedAt">) => {
      const nowStr = formatLocalTimestamp();
      const created: AuditInspectionRecord = {
        ...record,
        id: `insp-${Date.now()}`,
        submittedAt: nowStr,
      };
      setState((prev) => ({
        ...prev,
        inspections: [created, ...prev.inspections],
        weeklySchedules: prev.weeklySchedules.map((slot) =>
          slot.weekKey === record.weekKey &&
          slot.day === record.day &&
          slot.auditorSlot === record.auditorSlot &&
          slot.department === record.department
            ? {
                ...slot,
                status: "Completed",
                scorePercent: record.scorePercent,
                completedAt: nowStr,
              }
            : slot
        ),
      }));
      showToast(
        `Submitted ${record.department} (${record.formCode}) inspection — Score ${record.scorePercent}%.`
      );
      return created;
    },
    [setState, showToast]
  );

  const createAuditProblem = useCallback(
    (input: {
      department: DepartmentCode;
      title: string;
      description: string;
      severity: ProblemSeverity;
      areaOrLine: string;
      linkedQuestionCode?: string;
      itemCode?: string;
      photos?: ProblemPhoto[];
    }) => {
      if (!currentUser) return null;
      const nextNum = 42 + state.problems.length;
      const cleanPhotos = input.photos?.slice(0, 5);
      const problem: AuditProblem = {
        id: `prob-${Date.now()}`,
        code: `NC-2026-${String(nextNum).padStart(3, "0")}`,
        department: input.department,
        title: input.title.trim(),
        description: input.description.trim(),
        severity: input.severity,
        status: "Open",
        areaOrLine: input.areaOrLine.trim() || `${input.department} Shop Floor`,
        linkedQuestionCode: input.linkedQuestionCode?.trim() || undefined,
        itemCode: input.itemCode?.trim() || undefined,
        photos: cleanPhotos && cleanPhotos.length > 0 ? cleanPhotos : undefined,
        reportedByUserId: currentUser.id,
        reportedByName: currentUser.name,
        reportedByRole: currentUser.role,
        reportedAt: formatLocalTimestamp(),
      };

      setState((prev) => ({
        ...prev,
        problems: [problem, ...prev.problems],
      }));
      showToast(
        `Logged ${problem.severity} audit problem ${problem.code} for ${problem.department}.`
      );
      return problem;
    },
    [currentUser, state.problems.length, setState, showToast]
  );

  const submitProblemSolution = useCallback(
    (
      problemId: string,
      input: {
        rootCause: string;
        correctiveAction: string;
        targetDate: string;
        completionDate?: string;
      },
      nextStatus: Extract<ProblemStatus, "In Progress" | "Resolved">
    ) => {
      if (!currentUser) return;
      const nowStr = formatLocalTimestamp();
      setState((prev) => ({
        ...prev,
        problems: prev.problems.map((p) =>
          p.id === problemId
            ? {
                ...p,
                status: nextStatus,
                solution: {
                  rootCause: input.rootCause.trim(),
                  correctiveAction: input.correctiveAction.trim(),
                  targetDate: input.targetDate,
                  completionDate:
                    nextStatus === "Resolved"
                      ? input.completionDate || formatLocalDate()
                      : input.completionDate || undefined,
                  submittedByUserId: currentUser.id,
                  submittedByName: currentUser.name,
                  submittedByRole: currentUser.role,
                  submittedAt: nowStr,
                },
              }
            : p
        ),
      }));
      showToast(
        nextStatus === "Resolved"
          ? "Resolving solution submitted. Issue marked Resolved."
          : "Action plan saved. Issue marked In Progress."
      );
    },
    [currentUser, setState, showToast]
  );

  const value: AuditContextValue = {
    isHydrated,
    state,
    currentUser,
    toast,
    showToast,
    clearToast,
    login,
    logout,
    quickSwitchUser,
    resetDemoData,
    createUser,
    updateUserDepartments,
    resetUserPassword,
    deleteUser,
    randomizeWeekSchedule,
    updateWeeklySlot,
    replaceWeekSlots,
    updateYearlyCell,
    replaceYearlyPlan,
    updateChecklistMeta,
    addChecklistQuestion,
    updateChecklistQuestion,
    deleteChecklistQuestion,
    addReferenceImage,
    updateReferenceImage,
    deleteReferenceImage,
    submitAuditInspection,
    createAuditProblem,
    submitProblemSolution,
  };

  return (
    <AuditContext.Provider value={value}>{children}</AuditContext.Provider>
  );
}

export function useAudit() {
  const ctx = useContext(AuditContext);
  if (!ctx) {
    throw new Error("useAudit must be used within AuditProvider");
  }
  return ctx;
}
