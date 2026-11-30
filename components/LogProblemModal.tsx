"use client";

import React, { useState } from "react";
import { AlertTriangle, Plus, X } from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { DEPARTMENTS } from "@/lib/constants";
import { DepartmentCode, ProblemPhoto, ProblemSeverity } from "@/lib/types";
import { ProblemPhotoPicker } from "./ProblemPhotoPicker";

export function LogProblemModal({
  isOpen,
  onClose,
  defaultDepartment = "CC",
  allowedDepartments,
}: {
  isOpen: boolean;
  onClose: () => void;
  defaultDepartment?: DepartmentCode;
  allowedDepartments?: DepartmentCode[];
}) {
  const { createAuditProblem, state } = useAudit();
  const availableDepartments = allowedDepartments
    ? DEPARTMENTS.filter((d) => allowedDepartments.includes(d.code))
    : DEPARTMENTS;

  const [department, setDepartment] = useState<DepartmentCode>(defaultDepartment);
  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState<ProblemSeverity>("Major");
  const [areaOrLine, setAreaOrLine] = useState("");
  const [itemCode, setItemCode] = useState("");
  const [linkedQuestionCode, setLinkedQuestionCode] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<ProblemPhoto[]>([]);

  if (!isOpen) return null;

  const deptQuestions = state.checklists[department]?.questions ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    createAuditProblem({
      department,
      title,
      description,
      severity,
      areaOrLine: areaOrLine || `${department} Shop Floor`,
      linkedQuestionCode: linkedQuestionCode || undefined,
      itemCode: itemCode || undefined,
      photos,
    });
    setTitle("");
    setDescription("");
    setAreaOrLine("");
    setItemCode("");
    setLinkedQuestionCode("");
    setPhotos([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#0B1F3A] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-300" />
            <h3 className="text-sm font-semibold">
              Log Audit Problem / Non-Conformance
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Department *
              </label>
              <select
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value as DepartmentCode);
                  setLinkedQuestionCode("");
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0B1F3A]"
              >
                {availableDepartments.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.code} — {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Severity *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as ProblemSeverity)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0B1F3A]"
              >
                <option value="Minor">Minor</option>
                <option value="Major">Major</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Problem Title / Finding Summary *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Asymtek air pressure below 90Psi specification"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0B1F3A]"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Station / Area
              </label>
              <input
                type="text"
                value={areaOrLine}
                onChange={(e) => setAreaOrLine(e.target.value)}
                placeholder="e.g., Booth #1 / Line 2"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0B1F3A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Item Code / Article
              </label>
              <input
                type="text"
                value={itemCode}
                onChange={(e) => setItemCode(e.target.value)}
                placeholder="e.g., GPV-CC-44108"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0B1F3A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Checklist Item Ref
              </label>
              <select
                value={linkedQuestionCode}
                onChange={(e) => setLinkedQuestionCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0B1F3A]"
              >
                <option value="">General Observation</option>
                {deptQuestions.map((q) => (
                  <option key={q.id} value={q.code}>
                    {q.code} — {q.question.slice(0, 32)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Detailed Observation &amp; Evidence *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe exact non-conformance, measured value vs specification tolerance, and operator/station evidence..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0B1F3A]"
              required
            />
          </div>

          <ProblemPhotoPicker photos={photos} onChange={setPhotos} />

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14335C]"
            >
              <Plus className="h-3.5 w-3.5" />
              Submit Audit Problem
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
