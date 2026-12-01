"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { CURRENT_WEEK_KEY, DEPARTMENT_MAP, TODAY_DAY } from "@/lib/constants";
import { isAuditorRole, isLeadershipRole } from "@/lib/permissions";
import {
  AuditMetadata,
  AuditorRole,
  ChecklistAnswerStatus,
  ChecklistQuestion,
  DayOfWeek,
  DepartmentChecklist,
  DepartmentCode,
  FiveSFindingRow,
  ProblemPhoto,
  ProblemSeverity,
  User,
  WeeklyScheduleSlot,
} from "@/lib/types";
import { ProblemPhotoGallery, ProblemPhotoPicker } from "./ProblemPhotoPicker";
import { ProblemStatusBadge, SeverityBadge } from "./StatusBadge";

interface DraftResponse {
  status: ChecklistAnswerStatus | null;
  remarks: string;
}

export function AuditorWorkspaceView() {
  const { state, currentUser } = useAudit();

  const isAud = currentUser ? isAuditorRole(currentUser.role) : false;
  const isLeader = currentUser ? isLeadershipRole(currentUser.role) : false;

  const [previewAuditorSlot, setPreviewAuditorSlot] = useState<AuditorRole>(
    isAud ? (currentUser!.role as AuditorRole) : "Auditor 1"
  );

  const activeAuditorSlot: AuditorRole = isAud
    ? (currentUser!.role as AuditorRole)
    : previewAuditorSlot;

  const assignedSlots = useMemo(
    () =>
      state.weeklySchedules.filter(
        (s) =>
          s.weekKey === CURRENT_WEEK_KEY && s.auditorSlot === activeAuditorSlot
      ),
    [state.weeklySchedules, activeAuditorSlot]
  );

  const todaySlot =
    assignedSlots.find((s) => s.day === TODAY_DAY) ?? assignedSlots[0];

  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    todaySlot?.id ?? ""
  );

  const activeSlot =
    assignedSlots.find((s) => s.id === selectedSlotId) ?? todaySlot;
  const activeDept: DepartmentCode = activeSlot?.department ?? "CC";
  const activeDay: DayOfWeek = activeSlot?.day ?? TODAY_DAY;
  const checklist = state.checklists[activeDept];

  return (
    <div className="space-y-4">
      {/* Simple Day Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[#0B1F3A]">
            {activeAuditorSlot} Days:
          </span>
          {assignedSlots.map((slot) => {
            const isSelected = slot.id === activeSlot?.id;
            const isToday = slot.day === TODAY_DAY;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => setSelectedSlotId(slot.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                  isSelected
                    ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{slot.day}:</span>
                <span className="font-mono font-bold">{slot.department}</span>
                {isToday && (
                  <span className="rounded bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    TODAY
                  </span>
                )}
                {slot.status === "Completed" && (
                  <span className="text-xs text-emerald-400">✓</span>
                )}
              </button>
            );
          })}
        </div>

        {isLeader && (
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(["Auditor 1", "Auditor 2"] as AuditorRole[]).map((slotName) => (
              <button
                key={slotName}
                type="button"
                onClick={() => setPreviewAuditorSlot(slotName)}
                className={`rounded-md px-3 py-1 text-xs font-semibold ${
                  activeAuditorSlot === slotName
                    ? "bg-white text-[#0B1F3A] shadow-xs"
                    : "text-slate-600"
                }`}
              >
                {slotName}
              </button>
            ))}
          </div>
        )}
      </div>

      <AuditorInspectionForm
        key={`${currentUser?.id ?? "anon"}-${activeSlot?.id ?? activeDept}-${checklist.questions.length}`}
        activeDept={activeDept}
        activeDay={activeDay}
        activeSlot={activeSlot}
        activeAuditorSlot={activeAuditorSlot}
        checklist={checklist}
        currentUser={currentUser}
      />
    </div>
  );
}

function AuditorInspectionForm({
  activeDept,
  activeDay,
  activeSlot,
  activeAuditorSlot,
  checklist,
  currentUser,
}: {
  activeDept: DepartmentCode;
  activeDay: DayOfWeek;
  activeSlot: WeeklyScheduleSlot | undefined;
  activeAuditorSlot: AuditorRole;
  checklist: DepartmentChecklist;
  currentUser: User | null;
}) {
  const { state, submitAuditInspection, createAuditProblem, showToast } =
    useAudit();

  const [leftTab, setLeftTab] = useState<"checklist" | "5s">("checklist");

  const [metadata, setMetadata] = useState<AuditMetadata>(() => ({
    date: activeSlot?.dateLabel ?? "2026-11-30",
    startTime: "09:00",
    endTime: "10:15",
    auditorEpf: currentUser?.epfNumber ?? "EPF-4102",
    itemCode:
      activeDept === "CC" ? "GPV-CC-44108-R3" : `GPV-${activeDept}-10042`,
  }));

  const [responses, setResponses] = useState<Record<string, DraftResponse>>(
    () => {
      const initial: Record<string, DraftResponse> = {};
      for (const q of checklist.questions) {
        initial[q.id] = { status: null, remarks: "" };
      }
      return initial;
    }
  );

  const groupedSections = useMemo(() => {
    const map = new Map<string, ChecklistQuestion[]>();
    for (const q of checklist.questions) {
      const arr = map.get(q.section) ?? [];
      arr.push(q);
      map.set(q.section, arr);
    }
    return Array.from(map.entries());
  }, [checklist.questions]);

  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >(() => {
    const first = groupedSections[0]?.[0];
    return first ? { [first]: true } : {};
  });

  const [fiveSRows, setFiveSRows] = useState<FiveSFindingRow[]>(() => [
    {
      id: `5s-row-${activeDept}`,
      pillar: "2S Set in Order",
      location: `${activeDept} Main Bench`,
      observation: "",
      actionRequired: "",
      status: "Open",
    },
  ]);

  const [problemTitle, setProblemTitle] = useState("");
  const [problemSeverity, setProblemSeverity] =
    useState<ProblemSeverity>("Major");
  const [problemArea, setProblemArea] = useState("");
  const [problemLinkedCode, setProblemLinkedCode] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [problemPhotos, setProblemPhotos] = useState<ProblemPhoto[]>([]);

  const answeredCount = checklist.questions.filter(
    (q) =>
      responses[q.id]?.status !== null && responses[q.id]?.status !== undefined
  ).length;
  const passCount = checklist.questions.filter(
    (q) => responses[q.id]?.status === "Pass"
  ).length;
  const failCount = checklist.questions.filter(
    (q) => responses[q.id]?.status === "Fail"
  ).length;
  const naCount = checklist.questions.filter(
    (q) => responses[q.id]?.status === "N/A"
  ).length;
  const applicableCount = passCount + failCount;
  const liveScorePercent =
    applicableCount > 0 ? Math.round((passCount / applicableCount) * 100) : 100;

  const toggleSection = (sectionName: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }));
  };

  const setQuestionStatus = (
    questionId: string,
    status: ChecklistAnswerStatus
  ) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: {
        status,
        remarks: prev[questionId]?.remarks ?? "",
      },
    }));
  };

  const setQuestionRemarks = (questionId: string, remarks: string) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: {
        status: prev[questionId]?.status ?? null,
        remarks,
      },
    }));
  };

  const markSectionAllPass = (items: ChecklistQuestion[]) => {
    setResponses((prev) => {
      const next = { ...prev };
      for (const q of items) {
        next[q.id] = {
          status: "Pass",
          remarks: prev[q.id]?.remarks ?? "",
        };
      }
      return next;
    });
  };

  const prefillProblemFromQuestion = (q: ChecklistQuestion) => {
    setProblemLinkedCode(q.code);
    setProblemArea(`${activeDept} — ${q.section}`);
    setProblemTitle(`${q.question} (${q.code})`);
    const existingRemark = responses[q.id]?.remarks;
    setProblemDescription(
      existingRemark
        ? `${existingRemark} (Rule: ${q.tolerance})`
        : `Problem at check ${q.code}. Rule: ${q.tolerance}.`
    );
    setProblemSeverity(q.critical ? "Major" : "Minor");
  };

  const addFiveSRow = () => {
    setFiveSRows((prev) => [
      ...prev,
      {
        id: `5s-${Date.now()}`,
        pillar: "1S Sort",
        location: `${activeDept} Area`,
        observation: "",
        actionRequired: "",
        status: "Open",
      },
    ]);
  };

  const updateFiveSRow = (
    id: string,
    patch: Partial<Omit<FiveSFindingRow, "id">>
  ) => {
    setFiveSRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const removeFiveSRow = (id: string) => {
    setFiveSRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSubmitInspection = () => {
    if (!currentUser) return;
    if (answeredCount === 0) {
      showToast("Please check at least one question first.", "error");
      return;
    }

    const validFiveS = fiveSRows.filter(
      (r) => r.observation.trim() || r.actionRequired.trim()
    );

    submitAuditInspection({
      weekKey: CURRENT_WEEK_KEY,
      day: activeDay,
      department: activeDept,
      formCode: checklist.formCode,
      formVersion: checklist.formVersion,
      metadata,
      auditorUserId: currentUser.id,
      auditorName: currentUser.name,
      auditorSlot: activeAuditorSlot,
      responses: checklist.questions.map((q) => ({
        questionId: q.id,
        code: q.code,
        section: q.section,
        question: q.question,
        tolerance: q.tolerance,
        status: responses[q.id]?.status ?? "N/A",
        remarks: responses[q.id]?.remarks ?? "",
      })),
      fiveSFindings: validFiveS,
      passCount,
      failCount,
      naCount,
      scorePercent: liveScorePercent,
    });
  };

  const handleReportProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemTitle.trim() || !problemDescription.trim()) return;
    createAuditProblem({
      department: activeDept,
      title: problemTitle,
      description: problemDescription,
      severity: problemSeverity,
      areaOrLine: problemArea || `${activeDept} Area`,
      linkedQuestionCode: problemLinkedCode || undefined,
      itemCode: metadata.itemCode || undefined,
      photos: problemPhotos,
    });
    setProblemTitle("");
    setProblemDescription("");
    setProblemArea("");
    setProblemLinkedCode("");
    setProblemPhotos([]);
  };

  const deptProblems = state.problems.filter(
    (p) => p.department === activeDept
  );

  return (
    <>
      {/* Form Details Strip */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#0B1F3A] px-2.5 py-0.5 font-mono text-xs font-bold text-white">
              {activeDept}
            </span>
            <span className="text-base font-bold text-[#0B1F3A]">
              {DEPARTMENT_MAP[activeDept]?.label}
            </span>
            <span className="font-mono text-xs text-slate-400">
              {checklist.formCode} ({checklist.formVersion})
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">
              Checked{" "}
              <strong className="text-[#0B1F3A]">
                {answeredCount}/{checklist.questions.length}
              </strong>
            </span>
            <span className="rounded bg-emerald-50 px-2.5 py-0.5 font-mono font-bold text-emerald-700">
              {liveScorePercent}% Pass
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Date
            </label>
            <input
              type="date"
              value={metadata.date}
              onChange={(e) =>
                setMetadata((prev) => ({ ...prev, date: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Start Time
            </label>
            <input
              type="time"
              value={metadata.startTime}
              onChange={(e) =>
                setMetadata((prev) => ({ ...prev, startTime: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              End Time
            </label>
            <input
              type="time"
              value={metadata.endTime}
              onChange={(e) =>
                setMetadata((prev) => ({ ...prev, endTime: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Auditor EPF #
            </label>
            <input
              type="text"
              value={metadata.auditorEpf}
              onChange={(e) =>
                setMetadata((prev) => ({ ...prev, auditorEpf: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Item Code / Article
            </label>
            <input
              type="text"
              value={metadata.itemCode}
              onChange={(e) =>
                setMetadata((prev) => ({ ...prev, itemCode: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm"
            />
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Questions + 5S */}
        <div className="space-y-4 xl:col-span-7">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setLeftTab("checklist")}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-semibold ${
                    leftTab === "checklist"
                      ? "bg-[#0B1F3A] text-white"
                      : "text-slate-600"
                  }`}
                >
                  1. Check Questions ({checklist.questions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab("5s")}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-semibold ${
                    leftTab === "5s"
                      ? "bg-[#0B1F3A] text-white"
                      : "text-slate-600"
                  }`}
                >
                  2. 5S Check ({fiveSRows.length})
                </button>
              </div>

              <button
                type="button"
                onClick={handleSubmitInspection}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <ClipboardCheck className="h-4 w-4" />
                Save &amp; Finish Audit
              </button>
            </div>

            {leftTab === "checklist" ? (
              <div className="divide-y divide-slate-200">
                {groupedSections.map(([sectionName, items]) => {
                  const isOpen = Boolean(expandedSections[sectionName]);
                  const secAnswered = items.filter(
                    (q) =>
                      responses[q.id]?.status !== null &&
                      responses[q.id]?.status !== undefined
                  ).length;

                  return (
                    <div key={sectionName}>
                      <div className="flex items-center justify-between bg-slate-50 px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleSection(sectionName)}
                          className="flex items-center gap-2 text-left text-sm font-bold text-[#0B1F3A]"
                        >
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 text-slate-500" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-slate-500" />
                          )}
                          <span>{sectionName}</span>
                          <span className="font-mono text-xs font-medium text-slate-500">
                            ({secAnswered}/{items.length})
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => markSectionAllPass(items)}
                          className="rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          Mark All Pass
                        </button>
                      </div>

                      {isOpen && (
                        <div className="divide-y divide-slate-100">
                          {items.map((q) => {
                            const ans = responses[q.id]?.status ?? null;
                            const rem = responses[q.id]?.remarks ?? "";
                            return (
                              <div key={q.id} className="space-y-2.5 p-4">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <div className="text-sm font-semibold text-slate-900">
                                      <span className="mr-1.5 font-mono text-xs text-slate-400">
                                        {q.code}
                                      </span>
                                      {q.question}
                                    </div>
                                    <div className="mt-0.5 text-xs text-slate-500">
                                      Rule: {q.tolerance}
                                    </div>
                                  </div>
                                  <div className="flex shrink-0 gap-1.5">
                                    {(
                                      [
                                        "Pass",
                                        "Fail",
                                        "N/A",
                                      ] as ChecklistAnswerStatus[]
                                    ).map((opt) => (
                                      <button
                                        key={opt}
                                        type="button"
                                        onClick={() =>
                                          setQuestionStatus(q.id, opt)
                                        }
                                        className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
                                          ans === opt
                                            ? opt === "Pass"
                                              ? "border-emerald-600 bg-emerald-600 text-white"
                                              : opt === "Fail"
                                                ? "border-rose-600 bg-rose-600 text-white"
                                                : "border-slate-600 bg-slate-600 text-white"
                                            : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                                        }`}
                                      >
                                        {opt}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={rem}
                                    onChange={(e) =>
                                      setQuestionRemarks(q.id, e.target.value)
                                    }
                                    placeholder="Write note (optional)..."
                                    className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm outline-none focus:border-[#0B1F3A] focus:bg-white"
                                  />
                                  {ans === "Fail" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        prefillProblemFromQuestion(q)
                                      }
                                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
                                    >
                                      <AlertTriangle className="h-3.5 w-3.5" />
                                      Add to Problem Form →
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">
                    5S Notes for {activeDept}
                  </span>
                  <button
                    type="button"
                    onClick={addFiveSRow}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Row
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="px-2 py-2">5S Step</th>
                        <th className="px-2 py-2">Area</th>
                        <th className="px-2 py-2">What did you see?</th>
                        <th className="px-2 py-2">What needs fixing?</th>
                        <th className="px-2 py-2">Status</th>
                        <th className="w-8 px-2 py-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {fiveSRows.map((row) => (
                        <tr key={row.id}>
                          <td className="p-1.5">
                            <select
                              value={row.pillar}
                              onChange={(e) =>
                                updateFiveSRow(row.id, {
                                  pillar: e.target
                                    .value as FiveSFindingRow["pillar"],
                                })
                              }
                              className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs"
                            >
                              <option value="1S Sort">1S Sort</option>
                              <option value="2S Set in Order">
                                2S Set in Order
                              </option>
                              <option value="3S Shine">3S Shine</option>
                              <option value="4S Standardize">
                                4S Standardize
                              </option>
                              <option value="5S Sustain">5S Sustain</option>
                            </select>
                          </td>
                          <td className="p-1.5">
                            <input
                              type="text"
                              value={row.location}
                              onChange={(e) =>
                                updateFiveSRow(row.id, {
                                  location: e.target.value,
                                })
                              }
                              className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs"
                            />
                          </td>
                          <td className="p-1.5">
                            <input
                              type="text"
                              value={row.observation}
                              onChange={(e) =>
                                updateFiveSRow(row.id, {
                                  observation: e.target.value,
                                })
                              }
                              placeholder="Write what you found"
                              className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs"
                            />
                          </td>
                          <td className="p-1.5">
                            <input
                              type="text"
                              value={row.actionRequired}
                              onChange={(e) =>
                                updateFiveSRow(row.id, {
                                  actionRequired: e.target.value,
                                })
                              }
                              placeholder="Fix needed"
                              className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs"
                            />
                          </td>
                          <td className="p-1.5">
                            <select
                              value={row.status}
                              onChange={(e) =>
                                updateFiveSRow(row.id, {
                                  status: e.target.value as
                                    | "Open"
                                    | "Corrected",
                                })
                              }
                              className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs"
                            >
                              <option value="Open">Open</option>
                              <option value="Corrected">Corrected</option>
                            </select>
                          </td>
                          <td className="p-1.5 text-right">
                            {fiveSRows.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeFiveSRow(row.id)}
                                className="p-1 text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Report Problem + 5 Photos */}
        <div className="space-y-4 xl:col-span-5">
          <form
            id="report-problem-section"
            onSubmit={handleReportProblem}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <h4 className="text-base font-bold text-[#0B1F3A]">
                Report a Problem ({activeDept})
              </h4>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                What is the problem? *
              </label>
              <input
                type="text"
                value={problemTitle}
                onChange={(e) => setProblemTitle(e.target.value)}
                placeholder={`Short title for ${activeDept} problem`}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0B1F3A]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  How serious?
                </label>
                <select
                  value={problemSeverity}
                  onChange={(e) =>
                    setProblemSeverity(e.target.value as ProblemSeverity)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  <option value="Minor">Minor (Small)</option>
                  <option value="Major">Major (Medium)</option>
                  <option value="Critical">Critical (Urgent)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Question # (optional)
                </label>
                <select
                  value={problemLinkedCode}
                  onChange={(e) => setProblemLinkedCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">General</option>
                  {checklist.questions.map((q) => (
                    <option key={q.id} value={q.code}>
                      {q.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Where did you find it?
              </label>
              <input
                type="text"
                value={problemArea}
                onChange={(e) => setProblemArea(e.target.value)}
                placeholder="Line, Machine, or Station name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0B1F3A]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Full details *
              </label>
              <textarea
                rows={2}
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                placeholder="Explain what went wrong..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0B1F3A]"
                required
              />
            </div>

            <ProblemPhotoPicker
              photos={problemPhotos}
              onChange={setProblemPhotos}
            />

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800"
            >
              <Send className="h-4 w-4" />
              Send Problem to {activeDept}
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              {activeDept} Problems ({deptProblems.length})
            </h4>
            {deptProblems.length === 0 ? (
              <p className="text-sm text-slate-400">
                No problems reported yet in {activeDept}.
              </p>
            ) : (
              <div className="space-y-2">
                {deptProblems.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-slate-600">
                          {p.code}
                        </span>
                        <SeverityBadge severity={p.severity} />
                      </div>
                      <ProblemStatusBadge status={p.status} />
                    </div>
                    <p className="mt-1 font-medium text-slate-900">{p.title}</p>
                    <ProblemPhotoGallery photos={p.photos} compact={true} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
