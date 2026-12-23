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
    <dialog ref={dialog} onClose={onClose} aria-label="מזל טוב" className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-mist text-ink">
      <div className="relative isolate flex min-h-full flex-col items-center px-5 pt-[50dvh] pb-10 text-center">
        <Silk className="absolute inset-x-0 top-[4dvh] -z-10 h-[42dvh] w-full" thickness={0.16} />
        <p className="display text-7xl sm:text-9xl">מזל טוב!</p>
        <p className="mt-6 text-3xl font-light sm:text-5xl">{names}</p>
        <p className="mt-4 text-lg text-ink-soft">בשעה טובה ומוצלחת. בזכותך.</p>
        <button type="button" className="btn-primary mt-10 px-8" onClick={() => dialog.current?.close()}>אמן</button>
      </div>
    </dialog>
  );
};
