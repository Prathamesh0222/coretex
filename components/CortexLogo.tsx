import { useId } from "react";
import { cn } from "@/lib/utils";

export const LogoMark = ({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) => {
  const gradientId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className={cn(
        "shrink-0 rounded-[28%] shadow-lg shadow-blue-500/30 transition-all duration-300",
        className,
      )}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="56" y2="56">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <rect width="56" height="56" fill={`url(#${gradientId})`} />
      <rect
        x="0.5"
        y="0.5"
        width="55"
        height="55"
        rx="15"
        stroke="#fff"
        strokeOpacity="0.18"
      />
      <path
        d="M37.9 18.1A14 14 0 1 0 37.9 37.9"
        stroke="#fff"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="28" cy="28" r="4.5" fill="#fff" />
    </svg>
  );
};

export const CoretexLogo = ({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) => {
  return (
    <div className={cn("group flex items-center gap-2.5", className)}>
      <LogoMark
        size={size}
        className="group-hover:scale-105 group-hover:shadow-blue-500/50"
      />
      <span
        className="font-semibold tracking-tight leading-none"
        style={{ fontSize: size * 0.5 }}
      >
        Core<span className="text-blue-500">tex</span>
      </span>
    </div>
  );
};
