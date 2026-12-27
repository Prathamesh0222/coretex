export const FOLDER_FILL = "var(--folder-fill)";

export const FOLDER_D =
  "M-6 40 L-6 -6 L44 -6 L44 2 C47 2 49 6 51 12 " +
  "C54 24 59 36 72 36 L94 36 C100 36 106 42 106 50 " +
  "L106 106 L-6 106 Z";

export const SKY_CLIP =
  "M 0.42 0 L 1 0 L 1 0.36 L 0.72 0.36 " +
  "C 0.58 0.36 0.53 0.24 0.50 0.12 " +
  "C 0.48 0.05 0.46 0 0.42 0 Z";

export const FOLDER_SHELL =
  "relative isolate h-full min-h-[13.5rem] w-full overflow-hidden rounded-[1.65rem] border border-border dark:border-white/10";

export const FOLDER_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 28,
};
