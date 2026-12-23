import { cn } from "@/lib/utils";

type PortraitProps = {
  name: string;
  gender: "male" | "female";
  photoId?: string;
  className?: string;
};

export const Portrait = ({ name, gender, photoId, className }: PortraitProps) => {
  return (
    <span
      className={cn(
        "flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full font-display text-xl font-bold",
        gender === "female" ? "bg-accent-tint text-accent-deep" : "bg-sage-soft text-sage",
        className
      )}
    >
      {photoId ? (
        // A private photo behind an access check: the image optimizer must not cache it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/api/photos/${photoId}`} alt={`תמונה של ${name}`} className="size-full object-cover" />
      ) : (
        <span aria-hidden="true">{name.trim()[0] ?? "?"}</span>
      )}
    </span>
  );
};
