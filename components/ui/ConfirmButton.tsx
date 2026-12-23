"use client";

import { useRef } from "react";

type ConfirmButtonProps = {
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
  className?: string;
  children: React.ReactNode;
};

export const ConfirmButton = ({ title, text, confirmLabel, onConfirm, className = "btn-danger", children }: ConfirmButtonProps) => {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()}>
        {children}
      </button>
      <dialog ref={dialog} aria-label={title} className="w-[min(92vw,26rem)] rounded-2xl p-6 text-start text-ink">
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-2 text-ink-soft">{text}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn bg-danger text-white hover:bg-[#8a2d32]"
            onClick={() => {
              dialog.current?.close();
              onConfirm();
            }}
          >
            {confirmLabel}
          </button>
          <button type="button" className="btn-line" onClick={() => dialog.current?.close()}>
            ביטול
          </button>
        </div>
      </dialog>
    </>
  );
};
