"use client";

import type { ReactNode } from "react";

import { Cursor } from "~/lib/cursor";
import { useIsMobile } from "~/lib/hooks/use-mobile";

interface CursorProviderProps {
  children: ReactNode;
  enabled?: boolean;
}

const CursorProvider = ({ children, enabled = true }: CursorProviderProps) => {
  const isMobile = useIsMobile();

  return (
    <>
      {enabled && !isMobile && (
        <Cursor
          isGelly
          gellyAnimationAmount={1.8}
          stickAnimationAmount={0.15}
          magneticAnimationAmount={0.1}
          magneticAnimationEase="elastic.out(1,0.3)"
          cursorSize={20}
          animationDuration={0.5}
          cursorBackgrounColor="#352f36"
          cursorInnerColor="#F7EBDB"
        />
      )}
      {children}
    </>
  );
};

export default CursorProvider;
