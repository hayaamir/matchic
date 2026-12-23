"use client";

import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";

import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { addPhotoAction, deletePhotoAction } from "@/lib/actions/candidates.actions";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { useAction } from "@/components/ui/useAction";

type PhotoGalleryProps = { candidateId: string; photoIds: string[]; name: string; editable: boolean };

export const PhotoGallery = ({ candidateId, photoIds, name, editable }: PhotoGalleryProps) => {
  const { isPending, run } = useAction();

  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = new FormData();
      data.append("photo", await shrinkPhoto(file));
      run(() => addPhotoAction(candidateId, data), () => toast.success("התמונה נשמרה"));
    } catch {
      toast.error("לא הצלחנו לקרוא את התמונה. נסי קובץ JPG או PNG");
    }
  };

  if (!editable && photoIds.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-3">
      {photoIds.map((id, i) => (
        <div key={id} className="relative">
          <a href={`/api/photos/${id}`} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/photos/${id}`} alt={`${name}, תמונה ${i + 1}`} className="h-32 w-24 rounded-xl object-cover" />
          </a>
          {editable && (
            <ConfirmButton title="למחוק את התמונה?" text="אי אפשר לשחזר תמונה שנמחקה." confirmLabel="מחיקה" onConfirm={() => run(() => deletePhotoAction(id))} className="no-print absolute -end-2 -top-2 flex size-7 items-center justify-center rounded-full bg-ink text-white">
              <X size={14} aria-hidden="true" /><span className="sr-only">מחיקת תמונה {i + 1}</span>
            </ConfirmButton>
          )}
        </div>
      ))}
      {editable && photoIds.length < 6 && (
        <label className="no-print flex h-32 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-accent text-sm text-accent-deep has-focus-visible:outline-2">
          <ImagePlus size={20} aria-hidden="true" /> {isPending ? "שומרת…" : "תמונה"}
          <input type="file" accept="image/*" disabled={isPending} className="sr-only" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      )}
    </div>
  );
};
