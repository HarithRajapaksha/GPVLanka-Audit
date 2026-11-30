"use client";

import React from "react";
import { X } from "lucide-react";
import { ReferenceImage } from "@/lib/types";

export function ImageLightboxModal({
  image,
  onClose,
}: {
  image: ReferenceImage | null;
  onClose: () => void;
}) {
  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#0B1F3A] px-5 py-3.5 text-white">
          <div>
            <h3 className="text-sm font-semibold">{image.title}</h3>
            {image.caption && (
              <p className="mt-0.5 text-xs text-slate-300">{image.caption}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-600 p-1.5 text-slate-200 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close reference viewer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-100 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.url}
            alt={image.title}
            className="max-h-[75vh] w-auto rounded-lg border border-slate-300 bg-white object-contain shadow-sm"
          />
        </div>
      </div>
    </div>
  );
}
