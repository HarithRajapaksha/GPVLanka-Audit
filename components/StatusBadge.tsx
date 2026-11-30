"use client";

import React from "react";
import {
  ProblemSeverity,
  ProblemStatus,
  ScheduleSlotStatus,
  YearlyCellStatus,
} from "@/lib/types";

export function ProblemStatusBadge({
  status,
  verboseResolved = false,
}: {
  status: ProblemStatus;
  verboseResolved?: boolean;
}) {
  if (status === "Open") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
        Open
      </span>
    );
  }
  if (status === "In Progress") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
      {verboseResolved ? "Solution Submitted / Resolved" : "Resolved"}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: ProblemSeverity }) {
  if (severity === "Critical") {
    return (
      <span className="inline-flex items-center rounded border border-red-300 bg-red-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-red-800">
        Critical
      </span>
    );
  }
  if (severity === "Major") {
    return (
      <span className="inline-flex items-center rounded border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-orange-800">
        Major
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
      Minor
    </span>
  );
}

export function ScheduleStatusBadge({ status }: { status: ScheduleSlotStatus }) {
  if (status === "Completed") {
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
        Completed
      </span>
    );
  }
  if (status === "In Progress") {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
      Scheduled
    </span>
  );
}

export function YearlyCellBadge({ status }: { status: YearlyCellStatus }) {
  switch (status) {
    case "Completed":
      return (
        <span className="inline-flex w-full items-center justify-center rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
          Completed
        </span>
      );
    case "In Progress":
      return (
        <span className="inline-flex w-full items-center justify-center rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
          In Progress
        </span>
      );
    case "Delayed":
      return (
        <span className="inline-flex w-full items-center justify-center rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
          Delayed
        </span>
      );
    case "Planned":
      return (
        <span className="inline-flex w-full items-center justify-center rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
          Planned
        </span>
      );
    default:
      return (
        <span className="inline-flex w-full items-center justify-center rounded border border-dashed border-slate-200 bg-slate-50/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
          —
        </span>
      );
  }
}
