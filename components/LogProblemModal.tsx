"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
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
      areaOrLine: areaOrLine || `${department} Area`,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-3.5 text-white">
          <h3 className="text-sm font-semibold">Add Audit Problem</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 overflow-y-auto p-5">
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
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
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
                How serious? *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as ProblemSeverity)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="Minor">Minor (Small)</option>
                <option value="Major">Major (Medium)</option>
                <option value="Critical">Critical (Urgent)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              What is the problem? *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short problem title"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Where? (Line / Area)
              </label>
              <input
                type="text"
                value={areaOrLine}
                onChange={(e) => setAreaOrLine(e.target.value)}
                placeholder="e.g. Line 1"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Item Code
              </label>
              <input
                type="text"
                value={itemCode}
                onChange={(e) => setItemCode(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Question #
              </label>
              <select
                value={linkedQuestionCode}
                onChange={(e) => setLinkedQuestionCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">General</option>
                {deptQuestions.map((q) => (
                  <option key={q.id} value={q.code}>
                    {q.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Details *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what went wrong..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              required
            />
          </div>

          <ProblemPhotoPicker photos={photos} onChange={setPhotos} />

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14335C]"
            >
              <Plus className="h-4 w-4" />
              Save Problem
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
