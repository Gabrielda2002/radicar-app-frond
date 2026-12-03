import { useId } from "react";

export type LoadingStateVariant = "page" | "section" | "inline" | "overlay";
export type LoadingStateTone = "default" | "inverted";

export interface LoadingStateProps {
  variant?: LoadingStateVariant;
  /** Texto principal. Pasa `null` para mostrar solo el indicador. */
  label?: string | null;
  description?: string;
  /** `inverted` adapta los colores a fondos oscuros (pantallas de TV). */
  tone?: LoadingStateTone;
  className?: string;
}

const RING_SIZES: Record<LoadingStateVariant, string> = {
  page: "h-16 w-16",
  section: "h-11 w-11",
  inline: "h-5 w-5",
  overlay: "h-12 w-12",
};

const RING_STROKES: Record<LoadingStateVariant, number> = {
  page: 3.5,
  section: 4.5,
  inline: 7,
  overlay: 4,
};

interface LoadingRingProps {
  variant: LoadingStateVariant;
  tone: LoadingStateTone;
}

const LoadingRing = ({ variant, tone }: LoadingRingProps) => {
  const gradientId = useId().replace(/:/g, "");
  const trackColor =
    tone === "inverted" ? "text-white/25" : "text-slate-300 dark:text-gray-700";

  return (
    <svg
      viewBox="0 0 50 50"
      className={`${RING_SIZES[variant]} shrink-0 animate-spin ${trackColor} motion-reduce:animate-none`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0d9488" />
          <stop offset="55%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth={RING_STROKES[variant]}
      />
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={RING_STROKES[variant]}
        strokeLinecap="round"
        strokeDasharray="80 200"
      />
    </svg>
  );
};

const LoadingState = ({
  variant = "section",
  label = "Cargando…",
  description,
  tone = "default",
  className = "",
}: LoadingStateProps) => {
  const hasText = label !== null;
  const isInverted = tone === "inverted";

  const labelColor = isInverted
    ? "text-white"
    : "text-slate-800 dark:text-gray-100";
  const descriptionColor = isInverted
    ? "text-slate-300"
    : "text-slate-500 dark:text-gray-400";

  if (variant === "inline") {
    return (
      <span
        role="status"
        className={`inline-flex items-center gap-2.5 text-sm font-medium ${
          isInverted ? "text-slate-200" : "text-slate-500 dark:text-gray-400"
        } ${className}`}
      >
        <LoadingRing variant="inline" tone={tone} />
        {hasText ? <span>{label}</span> : null}
      </span>
    );
  }

  if (variant === "overlay") {
    return (
      <div
        role="status"
        className={`absolute inset-0 z-50 flex items-center justify-center ${className}`}
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <LoadingRing variant="overlay" tone={tone} />
          {hasText ? (
            <p className={`text-sm font-semibold ${labelColor}`}>{label}</p>
          ) : null}
        </div>
      </div>
    );
  }

  const isPage = variant === "page";

  return (
    <div
      role="status"
      className={`flex w-full flex-col items-center justify-center text-center ${
        isPage ? "min-h-[70vh] gap-6 px-6 py-16" : "gap-4 px-6 py-12"
      } ${className}`}
    >
      <div className="flex items-center justify-center">
        <LoadingRing variant={variant} tone={tone} />
      </div>

      {hasText ? (
        <div className={isPage ? "max-w-md space-y-2" : "space-y-1.5"}>
          <p
            className={`font-semibold ${labelColor} ${
              isPage ? "text-lg" : "text-sm"
            }`}
          >
            {label}
          </p>
          {description ? (
            <p
              className={`${descriptionColor} ${
                isPage ? "text-sm leading-relaxed" : "text-xs"
              }`}
            >
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default LoadingState;
