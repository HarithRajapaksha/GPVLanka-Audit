"use client";

import React, { useMemo, useRef, useState } from "react";
import { Check, Edit3, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { DEPARTMENTS } from "@/lib/constants";
import { ChecklistQuestion, DepartmentCode, ReferenceImage } from "@/lib/types";
import { ImageLightboxModal } from "./ImageLightboxModal";

export function ChecklistManagerView() {
  const {
    state,
    updateChecklistMeta,
    addChecklistQuestion,
    updateChecklistQuestion,
    deleteChecklistQuestion,
    addReferenceImage,
    deleteReferenceImage,
    showToast,
  } = useAudit();

  const [selectedDept, setSelectedDept] = useState<DepartmentCode>("CC");
  const [sectionFilter, setSectionFilter] = useState<string>("ALL");
  const [lightboxImage, setLightboxImage] = useState<ReferenceImage | null>(
    null
  );

  const checklist = state.checklists[selectedDept];
  const [editingMeta, setEditingMeta] = useState(false);
  const [metaCode, setMetaCode] = useState(checklist.formCode);
  const [metaVersion, setMetaVersion] = useState(checklist.formVersion);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newSection, setNewSection] = useState("General");
  const [newQuestion, setNewQuestion] = useState("");
  const [newTolerance, setNewTolerance] = useState("");
  const [newCritical, setNewCritical] = useState(false);

  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(
    null
  );
  const [editDraft, setEditDraft] = useState<Omit<ChecklistQuestion, "id">>({
    code: "",
    section: "",
    question: "",
    tolerance: "",
    critical: false,
  });

  const addImageInputRef = useRef<HTMLInputElement>(null);

  const handleSelectDept = (dept: DepartmentCode) => {
    setSelectedDept(dept);
    setSectionFilter("ALL");
    setEditingMeta(false);
    setMetaCode(state.checklists[dept].formCode);
    setMetaVersion(state.checklists[dept].formVersion);
    setEditingQuestionId(null);
    setShowAddForm(false);
  };

  const uniqueSections = useMemo(() => {
    const seen = new Set<string>();
    for (const q of checklist.questions) {
      seen.add(q.section);
    }
    return Array.from(seen);
  }, [checklist.questions]);

  const groupedQuestions = useMemo(() => {
    const filtered =
      sectionFilter === "ALL"
        ? checklist.questions
        : checklist.questions.filter((q) => q.section === sectionFilter);

    const groups = new Map<string, ChecklistQuestion[]>();
    for (const q of filtered) {
      const arr = groups.get(q.section) ?? [];
      arr.push(q);
      groups.set(q.section, arr);
    }
    return Array.from(groups.entries());
  }, [checklist.questions, sectionFilter]);

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    const generatedCode =
      newCode.trim() ||
      `${selectedDept}-${String(checklist.questions.length + 1).padStart(2, "0")}`;

    addChecklistQuestion(selectedDept, {
      code: generatedCode,
      section: newSection.trim() || "General",
      question: newQuestion.trim(),
      tolerance: newTolerance.trim() || "Check normal factory rule",
      critical: newCritical,
    });

    setNewCode("");
    setNewQuestion("");
    setNewTolerance("");
    setNewCritical(false);
    setShowAddForm(false);
  };

  const handleUploadNewImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      showToast("Please pick an image smaller than 2.5MB.", "error");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const res = addReferenceImage(selectedDept, {
          title: file.name.replace(/\.[^/.]+$/, ""),
          caption: `${selectedDept} guide picture`,
          url: reader.result,
        });
        if (!res.ok) showToast(res.error ?? "Max 2 pictures allowed", "error");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-4">
      {/* Simple Top Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedDept}
            onChange={(e) => handleSelectDept(e.target.value as DepartmentCode)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#0B1F3A]"
          >
            {DEPARTMENTS.map((d) => (
              <option key={d.code} value={d.code}>
                {d.code} — {d.label} ({state.checklists[d.code].questions.length})
              </option>
            ))}
          </select>

          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
          >
            <option value="ALL">All Sections ({uniqueSections.length})</option>
            {uniqueSections.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>

          {editingMeta ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={metaCode}
                onChange={(e) => setMetaCode(e.target.value)}
                className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm"
              />
              <input
                type="text"
                value={metaVersion}
                onChange={(e) => setMetaVersion(e.target.value)}
                className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  updateChecklistMeta(selectedDept, metaCode, metaVersion);
                  setEditingMeta(false);
                }}
                className="rounded-lg bg-emerald-600 p-1.5 text-white"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditingMeta(false)}
                className="rounded-lg bg-slate-200 p-1.5 text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMetaCode(checklist.formCode);
                setMetaVersion(checklist.formVersion);
                setEditingMeta(true);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {checklist.formCode} ({checklist.formVersion})
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14335C]"
        >
          <Plus className="h-4 w-4" />
          Add Question
        </button>
      </div>

      {/* Simple Guide Pictures Row (up to 2) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-semibold text-[#0B1F3A]">
            Guide Pictures ({checklist.referenceImages.length}/2):
          </span>
          {checklist.referenceImages.map((img, i) => (
            <div
              key={img.id}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1"
            >
              <button
                type="button"
                onClick={() => setLightboxImage(img)}
                className="text-xs font-medium text-[#0B1F3A] hover:underline"
              >
                Picture #{i + 1}: {img.title}
              </button>
              <button
                type="button"
                onClick={() => deleteReferenceImage(selectedDept, img.id)}
                className="text-slate-400 hover:text-rose-600"
                title="Remove picture"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div>
          <input
            ref={addImageInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadNewImage}
            className="hidden"
          />
          <button
            type="button"
            disabled={checklist.referenceImages.length >= 2}
            onClick={() => addImageInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Add Picture
          </button>
        </div>
      </div>

      {/* Add Question Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddQuestion}
          className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder={`Code (e.g. ${selectedDept}-${checklist.questions.length + 1})`}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
            />
            <input
              type="text"
              list="section-suggestions"
              value={newSection}
              onChange={(e) => setNewSection(e.target.value)}
              placeholder="Section name *"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              required
            />
            <datalist id="section-suggestions">
              {uniqueSections.map((sec) => (
                <option key={sec} value={sec} />
              ))}
            </datalist>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={newCritical}
                onChange={(e) => setNewCritical(e.target.checked)}
              />
              Important / Must Pass
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="What to check? *"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              required
            />
            <input
              type="text"
              value={newTolerance}
              onChange={(e) => setNewTolerance(e.target.value)}
              placeholder="Normal limit / rule (e.g. 22–27°C)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B1F3A] px-4 py-1.5 text-sm font-semibold text-white"
            >
              Save Question
            </button>
          </div>
        </form>
      )}

      {/* Simple Section Tables */}
      <div className="space-y-3">
        {groupedQuestions.map(([sectionName, items]) => (
          <div
            key={sectionName}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-2.5">
              <span className="text-sm font-bold text-[#0B1F3A]">
                {sectionName}
              </span>
              <span className="text-xs text-slate-500">
                {items.length} items
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {items.map((q) =>
                editingQuestionId === q.id ? (
                  <div key={q.id} className="space-y-2.5 bg-sky-50/40 p-4">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        value={editDraft.code}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            code: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm"
                      />
                      <input
                        type="text"
                        value={editDraft.section}
                        onChange={(e) =>
                          setEditDraft((prev) => ({
                            ...prev,
                            section: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={editDraft.critical}
                          onChange={(e) =>
                            setEditDraft((prev) => ({
                              ...prev,
                              critical: e.target.checked,
                            }))
                          }
                        />
                        Must Pass
                      </label>
                    </div>
                    <input
                      type="text"
                      value={editDraft.question}
                      onChange={(e) =>
                        setEditDraft((prev) => ({
                          ...prev,
                          question: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={editDraft.tolerance}
                      onChange={(e) =>
                        setEditDraft((prev) => ({
                          ...prev,
                          tolerance: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingQuestionId(null)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateChecklistQuestion(
                            selectedDept,
                            editingQuestionId,
                            editDraft
                          );
                          setEditingQuestionId(null);
                        }}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    key={q.id}
                    className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          {q.code}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {q.question}
                        </span>
                        {q.critical && (
                          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700">
                            Key Check
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        Rule: {q.tolerance}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingQuestionId(q.id);
                          setEditDraft({
                            code: q.code,
                            section: q.section,
                            question: q.question,
                            tolerance: q.tolerance,
                            critical: q.critical,
                          });
                        }}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0B1F3A]"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          deleteChecklistQuestion(selectedDept, q.id)
                        }
                        className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        ))}
      </div>

      <ImageLightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
