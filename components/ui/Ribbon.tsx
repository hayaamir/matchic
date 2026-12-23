export const logoRibbonPath = "M2 24C22 40 40 34 52 20S74 2 70 14 48 38 66 34 96 4 118 18";

type RibbonProps = { className?: string };

// The ribbon of the Matchic logo, used wherever two people are tied together.
export const Ribbon = ({ className }: RibbonProps) => {
  return (
    <svg viewBox="0 0 120 40" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="mc-ribbon" x1="0" x2="1">
          <stop offset="0" stopColor="#F0B8B5" />
          <stop offset="1" stopColor="#B4616A" />
        </linearGradient>
      </defs>
      <path
        className="ribbon-path"
        pathLength={1}
        d={logoRibbonPath}
        stroke="url(#mc-ribbon)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
};
