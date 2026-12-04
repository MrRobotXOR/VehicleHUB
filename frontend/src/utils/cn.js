/**
 * Minimal className joiner — avoids pulling in clsx/tailwind-merge
 * for now. Replace with clsx + twMerge in later phases if needed.
 */
export const cn = (...classes) =>
  classes.filter(Boolean).join(' ');
