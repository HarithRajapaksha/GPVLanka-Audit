"use client";

import React, { useRef, useState } from "react";
import { Camera, ImagePlus, Maximize2, X } from "lucide-react";
import { useAudit } from "@/context/AuditContext";
import { MAX_PROBLEM_PHOTOS, processProblemPhotos } from "@/lib/imageUpload";
import { ProblemPhoto, ReferenceImage } from "@/lib/types";
import { ImageLightboxModal } from "./ImageLightboxModal";

export function ProblemPhotoPicker({
  photos,
  onChange,
}: {
  photos: ProblemPhoto[];
  onChange: React.Dispatch<React.SetStateAction<ProblemPhoto[]>>;
}) {
  const { showToast } = useAudit();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<ReferenceImage | null>(null);

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    try {
      const { photos: added, warning } = await processProblemPhotos(
        files,
        photos.length,
        MAX_PROBLEM_PHOTOS
      );
      if (added.length > 0) {
        onChange((prev) => [...prev, ...added].slice(0, MAX_PROBLEM_PHOTOS));
      }
      if (warning) {
        showToast(warning, added.length > 0 ? "info" : "error");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to attach images.",
        "error"
      );
    } finally {
      setIsProcessing(false);
      e.target.value = "";
    }
  };

  const removePhoto = (photoId: string) => {
    onChange((prev) => prev.filter((p) => p.id !== photoId));
  };

  const openLightbox = (photo: ProblemPhoto, index: number) => {
    setPreviewPhoto({
      id: photo.id,
      title: `Evidence Photo ${index + 1} — ${photo.name}`,
      caption: `Attached on ${photo.addedAt}`,
      url: photo.url,
      uploadedAt: photo.addedAt,
    });
  };

  const remainingSlots = MAX_PROBLEM_PHOTOS - photos.length;

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Camera className="h-3.5 w-3.5 text-[#0B1F3A]" />
          <span className="text-xs font-semibold text-slate-700">
            Evidence Pictures ({photos.length}/{MAX_PROBLEM_PHOTOS})
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFilesSelected}
          className="hidden"
        />

        <button
          type="button"
          disabled={remainingSlots <= 0 || isProcessing}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0B1F3A] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ImagePlus className="h-3.5 w-3.5 text-sky-700" />
          {isProcessing
            ? "Processing..."
            : remainingSlots <= 0
              ? "5/5 Pictures Attached"
              : `Add Pictures (${remainingSlots} left)`}
        </button>
      </div>

      {/* 5-Slot Thumbnail Grid */}
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: MAX_PROBLEM_PHOTOS }).map((_, idx) => {
          const photo = photos[idx];
          if (photo) {
            return (
              <div
                key={photo.id}
                className="group relative aspect-square overflow-hidden rounded-md border border-slate-300 bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.name}
                  onClick={() => openLightbox(photo, idx)}
                  className="h-full w-full cursor-pointer object-cover"
                />
                <span className="absolute bottom-1 left-1 rounded bg-slate-900/75 px-1 py-0.5 text-[9px] font-bold text-white">
                  #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  className="absolute right-1 top-1 rounded-full bg-rose-600 p-0.5 text-white shadow-xs transition hover:bg-rose-700"
                  title="Remove picture"
                  aria-label={`Remove picture ${idx + 1}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          }

          return (
            <button
              key={`empty-slot-${idx}`}
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-white/80 text-slate-400 transition hover:border-[#0B1F3A] hover:bg-white hover:text-[#0B1F3A]"
              title={`Add picture ${idx + 1} of ${MAX_PROBLEM_PHOTOS}`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span className="mt-0.5 text-[9px] font-semibold">
                Pic {idx + 1}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-1.5 text-[10px] text-slate-500">
        Attach up to 5 shop-floor evidence photos (click slots or select
        multiple files at once).
      </p>

      <ImageLightboxModal
        image={previewPhoto}
        onClose={() => setPreviewPhoto(null)}
      />
    </div>
  );
}

export function ProblemPhotoGallery({
  photos,
  compact = false,
}: {
  photos?: ProblemPhoto[];
  compact?: boolean;
}) {
  const [previewPhoto, setPreviewPhoto] = useState<ReferenceImage | null>(null);

  if (!photos || photos.length === 0) return null;

  return (
    <div className={compact ? "mt-2" : "mt-3"}>
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
        <Camera className="h-3.5 w-3.5 text-[#0B1F3A]" />
        <span>Attached Evidence Pictures ({photos.length})</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() =>
              setPreviewPhoto({
                id: photo.id,
                title: `Evidence Picture #${idx + 1} — ${photo.name}`,
                caption: `Uploaded ${photo.addedAt}`,
                url: photo.url,
                uploadedAt: photo.addedAt,
              })
            }
            className={`group relative overflow-hidden rounded-lg border border-slate-300 bg-white transition hover:border-[#0B1F3A] ${
              compact ? "h-14 w-14" : "h-20 w-24"
            }`}
            title={`Click to enlarge ${photo.name}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt={photo.name}
              className="h-full w-full object-cover"
            />
            <span className="absolute bottom-0.5 left-0.5 rounded bg-slate-900/75 px-1 text-[9px] font-bold text-white">
              #{idx + 1}
            </span>
            <span className="absolute right-0.5 top-0.5 rounded bg-slate-900/65 p-0.5 text-white opacity-0 transition group-hover:opacity-100">
              <Maximize2 className="h-2.5 w-2.5" />
            </span>
          </button>
        ))}
      </div>

      <ImageLightboxModal
        image={previewPhoto}
        onClose={() => setPreviewPhoto(null)}
      />
    </div>
  );
}
