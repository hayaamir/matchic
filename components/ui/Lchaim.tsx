import Image from "next/image";

import { cn } from "@/lib/utils";
import cupEnd from "@/public/objects/cup-end.webp";
import cupStart from "@/public/objects/cup-start.webp";

type LchaimProps = { className?: string };

// The sign of Matchic: two cups that meet. Both pictures share one frame, so they touch at its centre.
export const Lchaim = ({ className }: LchaimProps) => {
  return (
    <div aria-hidden="true" className={cn("relative", className)}>
      <Image src={cupStart} alt="" priority sizes="(min-width: 1024px) 800px, 100vw" className="cup-start w-full" />
      <Image src={cupEnd} alt="" priority sizes="(min-width: 1024px) 800px, 100vw" className="cup-end absolute inset-0 w-full" />
      <svg viewBox="0 0 100 60" fill="none" className="absolute inset-x-[35%] bottom-[84%] w-[30%]">
        {["M50 52V22", "M36 54 24 32", "M64 54 76 32"].map((d) => (
          <path key={d} d={d} pathLength={1} className="spark" stroke="var(--mc-apricot)" strokeWidth="3.5" strokeLinecap="round" />
        ))}
      </svg>
    </div>
  );
};
