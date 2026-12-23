"use client";

import { useEffect, useRef } from "react";

import { Silk } from "./Silk";

type CelebrationProps = { names: string; onClose: () => void };

// The moment the whole work was for. It gets the whole screen.
export const Celebration = ({ names, onClose }: CelebrationProps) => {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} onClose={onClose} aria-label="מזל טוב" className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-wine text-cream">
      <div className="relative isolate flex min-h-full flex-col items-center justify-center px-5 text-center">
        <Silk className="absolute inset-0 -z-10 size-full opacity-60" />
        <p className="font-display text-7xl leading-none font-bold sm:text-9xl">מזל טוב!</p>
        <p className="mt-6 font-display text-3xl sm:text-5xl">{names}</p>
        <p className="mt-4 text-lg text-cream/85">בשעה טובה ומוצלחת. בזכותך.</p>
        <button type="button" className="btn-cream mt-10 px-8" onClick={() => dialog.current?.close()}>אמן</button>
      </div>
    </dialog>
  );
};
