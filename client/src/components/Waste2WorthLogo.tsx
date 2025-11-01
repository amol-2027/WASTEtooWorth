interface Waste2WorthLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Waste2WorthLogo({
  className = "",
  showText = true,
  size = "md",
}: Waste2WorthLogoProps) {
  const iconSizes = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  const textSizes = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-xl",
  };

  // Dark green color
  const darkGreen = "#166534";
  // Yellow-orange color
  const yellowOrange = "#F59E0B";

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Logo Icon */}
      <svg
        className={iconSizes[size]}
        viewBox="0 0 48 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Recycling arrows - dark green, curving around the top and right */}
        <path
          d="M8 20 Q12 16 18 14 Q22 12 26 12 L32 12"
          stroke={darkGreen}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M34 12 Q38 14 38 18"
          stroke={darkGreen}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M36 20 Q40 22 40 26"
          stroke={darkGreen}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Main circle outline - dark green */}
        <circle
          cx="24"
          cy="24"
          r="17"
          stroke={darkGreen}
          strokeWidth="2.5"
          fill="none"
        />

        {/* Inner yellow-orange circle */}
        <circle cx="24" cy="24" r="13" fill={yellowOrange} />

        {/* Fork icon - white, on the left side */}
        <g transform="translate(14, 18)">
          <path
            d="M2 0 L2 12 M1 2.5 L3 2.5 M0.5 5 L3.5 5 M0 7 L4 7 M0.5 9 L3.5 9"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Leaf icon - dark green, on the right side, positioned vertically */}
        <g transform="translate(28, 16)">
          <path
            d="M3 0 Q4 1 4.5 3 Q5 5 4.5 7 Q4 9 3 11 Q2 9 1.5 7 Q1 5 1.5 3 Q2 1 3 0 Z"
            fill={darkGreen}
          />
          <line x1="3" y1="0" x2="3" y2="11" stroke="white" strokeWidth="0.5" />
        </g>

        {/* Speech bubble extension at bottom - dark green */}
        <path d="M24 41 L20 47 L28 47 Z" fill={darkGreen} />
      </svg>

      {/* Text */}
      {showText && (
        <div
          className={`flex flex-col leading-tight font-bold ${textSizes[size]}`}
          style={{ color: darkGreen }}
        >
          <span>Waste</span>
          <span>2Worth</span>
        </div>
      )}
    </div>
  );
}
