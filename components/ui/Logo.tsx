import { cn } from "@/lib/utils";

type LogoProps = { alt?: string; className?: string };

// The logo in cream, for wine backgrounds.
export const Logo = ({ alt = "Matchic", className }: LogoProps) => {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-cream.png" alt={alt} width={132} height={44} className={cn("block", className)} />;
};
