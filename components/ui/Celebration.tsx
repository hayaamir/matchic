"use client";

import { useEffect, useRef } from "react";

import { Lchaim } from "./Lchaim";

type CelebrationProps = { names: string; onClose: () => void };

// The moment the whole work was for. It gets the whole screen.
export const Celebration = ({ names, onClose }: CelebrationProps) => {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} onClose={onClose} aria-label="מזל טוב" className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-wine text-cream">
      <div className="flex min-h-full flex-col items-center justify-center px-5 py-10 text-center">
        <Lchaim className="w-[min(90vw,34rem)]" />
        <p className="display mt-6 text-7xl sm:text-9xl">מזל טוב!</p>
        <p className="mt-4 font-display text-3xl font-bold text-apricot sm:text-5xl">{names}</p>
        <p className="mt-4 text-lg">בשעה טובה ומוצלחת. בזכותך.</p>
        <button type="button" className="btn-apricot mt-8 px-10" onClick={() => dialog.current?.close()}>לחיים, לחיים!</button>
      </div>
    </dialog>
  );
};
