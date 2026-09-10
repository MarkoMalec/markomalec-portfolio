"use client";

import type { CurtainPhase } from "~/hooks/useRouteCurtain";

type CurtainProps = {
  phase: CurtainPhase;
  instant: boolean;
  label: string;
};

/**
 * The curtain itself. It names where you are going while it covers — the
 * one beat in the transition where there is nothing else to look at.
 */
export default function Curtain({ phase, instant, label }: CurtainProps) {
  return (
    <div
      className="group bg-ink text-paper ease-site-in-out-expo pointer-events-none fixed inset-0 z-[95] grid translate-y-full place-items-center transition-transform duration-[640ms] will-change-transform data-[instant=true]:transition-none data-[phase=cover]:[pointer-events:all] data-[phase=cover]:translate-y-0 data-[phase=reveal]:-translate-y-full data-[phase=reveal]:duration-[780ms]"
      data-phase={phase}
      data-instant={instant}
      aria-hidden={phase === "idle"}
    >
      <span
        className="font-site-accent [transform:translateY(24px)] text-[clamp(2rem,7vw,6rem)] leading-none tracking-[-0.02em] italic opacity-0 [transition:opacity_420ms_var(--ease-out-expo)_120ms,transform_620ms_var(--ease-out-expo)_120ms] group-data-[phase=cover]:[transform:none] group-data-[phase=cover]:opacity-100"
        aria-live="polite"
      >
        {label}
      </span>
    </div>
  );
}
