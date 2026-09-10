"use client";

import React, { useCallback, useLayoutEffect, useRef } from "react";
import type { FC } from "react";

import { gsap, Expo, Power4 } from "gsap";
import { ArrowUpRight, Mail } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * The marks the cursor can wear, named from the DOM through
 * `data-cursor-icon`. Registered by hand rather than resolved through
 * lucide's dynamic index: that index is ~1,600 lazy imports behind a map that
 * has to ship on the critical path, which is a great deal of machinery for the
 * two marks this site draws. Adding an icon is one line here.
 */
const ICONS = {
  "arrow-up-right": ArrowUpRight,
  mail: Mail,
} satisfies Record<string, LucideIcon>;

type IconName = keyof typeof ICONS;

interface Point {
  x: number;
  y: number;
}

/** gsap.quickSetter writes one property straight to the node, no tween. Its
 *  own declaration returns a bare `Function`, so it is narrowed here once to
 *  what it actually is: one property writer for one node. */
type QuickSetter = (value: number | string) => void;

const quickSetter = (target: Element, property: string, unit?: string) =>
  gsap.quickSetter(target, property, unit) as QuickSetter;

/** Filled in once the cursor node exists; empty until then. */
interface CursorSetters {
  x?: QuickSetter;
  y?: QuickSetter;
  rotation?: QuickSetter;
  scaleX?: QuickSetter;
  scaleY?: QuickSetter;
  willChange?: QuickSetter;
  inner?: { rotation: QuickSetter };
}

function useInstance<T>(create: () => T): T {
  const ref = useRef<T | null>(null);
  ref.current ??= create();
  return ref.current;
}

function useTicker(callback: () => void, paused?: boolean) {
  useLayoutEffect(() => {
    if (!paused && callback) {
      gsap.ticker.add(callback);
    }
    return () => {
      gsap.ticker.remove(callback);
    };
  }, [callback, paused]);
}

interface CursorProps {
  isGelly?: boolean; // Keep this to enable/disable the effect easily
  animationDuration?: number;
  animationEase?: string | gsap.EaseFunction | undefined;
  gellyAnimationAmount?: number; // This will act as the main 'skewing' factor intensity
  // gellyAnimationDuration?: number; // Unused
  skewingDelta?: number; // <-- New prop from library logic
  skewingDeltaMax?: number; // <-- New prop from library logic
  stickAnimationAmount?: number; // Keep for stick position calculation
  stickAnimationDuration?: number; // Keep for stick position calculation
  stickAnimationEase?: string | gsap.EaseFunction | undefined; // Keep for stick position calculation
  // stickSkewAmount?: number; // Removed
  // stickMaxSkew?: number; // Removed
  magneticAnimationAmount?: number;
  magneticAnimationDuration?: number;
  magneticAnimationEase?: string | gsap.EaseFunction | undefined;
  colorAnimationEase?: string | gsap.EaseFunction | undefined;
  colorAnimationDuration?: number;
  backgroundImageAnimationEase?: string | gsap.EaseFunction | undefined;
  backgroundImageAnimationDuration?: number;
  sizeAnimationEase?: string | gsap.EaseFunction | undefined;
  sizeAnimationDuration?: number;
  textAnimationEase?: string | gsap.EaseFunction | undefined;
  textAnimationDuration?: number;
  cursorSize?: number;
  cursorBackgrounColor?: string;
  exclusionBackgroundColor?: string;
  cursorInnerColor?: string;
  iconSize?: number | string;
}

export const Cursor: FC<CursorProps> = ({
  isGelly = true, // Default to true to enable effect
  animationDuration = 0.55, // Adjusted default based on library
  animationEase = Expo.easeOut, // Keep or adjust
  gellyAnimationAmount = 1, // Default factor (library used separate factors per state)
  skewingDelta = 0.001, // <-- Default from library
  skewingDeltaMax = 0.15, // <-- Default from library
  stickAnimationAmount = 0.15, // Adjusted default based on library stickDelta
  stickAnimationDuration = 0.7, // Keep or adjust
  stickAnimationEase = Power4.easeOut, // Keep or adjust
  magneticAnimationAmount = 0.2,
  magneticAnimationDuration = 0.7,
  magneticAnimationEase = Power4.easeOut,
  colorAnimationEase = Power4.easeOut,
  colorAnimationDuration = 0.2,
  backgroundImageAnimationEase = undefined,
  backgroundImageAnimationDuration = 0,
  sizeAnimationEase = Expo.easeOut,
  sizeAnimationDuration = 0.5,
  textAnimationEase = Expo.easeOut,
  textAnimationDuration = 1,
  cursorSize = 48,
  iconSize,
  cursorBackgrounColor = "#000",
  exclusionBackgroundColor = "#fff",
  cursorInnerColor = "#fff",
}) => {
  const [iconName, setIconName] = React.useState<IconName | null>(null);
  const [iconColor, setIconColor] = React.useState<string | null>(null);
  const [activeIconSize, setActiveIconSize] = React.useState<
    number | string | undefined
  >();
  const [activeIconStrokeWidth, setActiveIconStrokeWidth] = React.useState<
    number | string | undefined
  >();
  const [cursorText, setCursorText] = React.useState("");
  const cursor = useRef<HTMLDivElement | null>(null);
  const cursorInner = useRef<HTMLDivElement | null>(null);
  const stickStatus = useRef(false); // Keep for stick position logic
  const stickPos = useRef<{ x: number; y: number } | null>(null); // Store stick target position

  const pos: Point = useInstance(() => ({ x: 0, y: 0 }));
  const vel: Point = useInstance(() => ({ x: 0, y: 0 }));
  const set: CursorSetters = useInstance<CursorSetters>(() => ({}));

  // `pos` and `set` come from useInstance, so they are the same objects for
  // the life of the component — the dependency list is honest, not a re-run.
  useLayoutEffect(() => {
    // Start off screen: the cursor should never flash at the origin.
    pos.x = -window.innerWidth;
    pos.y = -window.innerHeight;

    const node = cursor.current;
    const innerNode = cursorInner.current;
    if (!node) return;

    gsap.set(node, { xPercent: -50, yPercent: -50 });
    set.x = quickSetter(node, "x", "px");
    set.y = quickSetter(node, "y", "px");
    set.rotation = quickSetter(node, "rotation", "deg");
    set.scaleX = quickSetter(node, "scaleX");
    set.scaleY = quickSetter(node, "scaleY");
    set.willChange = quickSetter(node, "willChange");

    if (innerNode) {
      set.inner = { rotation: quickSetter(innerNode, "rotate", "deg") };
    }
  }, [pos, set]);

  const loop = useCallback(() => {
    const { x, y, rotation, scaleX, scaleY, willChange, inner } = set;
    // Nothing to write to until the cursor node has been measured.
    if (!x || !y || !rotation || !scaleX || !scaleY || !willChange) return;

    // Apply position updates using the animated position.
    x(pos.x);
    y(pos.y);

    if (isGelly && gellyAnimationAmount > 0) {
      willChange("transform");

      // The lag between the pointer and the body of the cursor is the
      // deformation: the faster it is chasing, the more it stretches along
      // the direction of travel and pinches across it.
      const distance = Math.hypot(vel.x, vel.y);
      const scale =
        Math.min(distance * skewingDelta, skewingDeltaMax) *
        gellyAnimationAmount;
      const angle = (Math.atan2(vel.y, vel.x) * 180) / Math.PI;

      rotation(angle);
      scaleX(1 + scale);
      scaleY(1 - scale);
      inner?.rotation(-angle);
    } else {
      willChange("auto");
      rotation(0);
      scaleX(1);
      scaleY(1);
      inner?.rotation(0);
    }
  }, [
    isGelly,
    gellyAnimationAmount,
    skewingDelta,
    skewingDeltaMax,
    pos,
    vel,
    set,
  ]);

  useLayoutEffect(() => {
    const magneticElements = document.querySelectorAll(
      "[data-cursor-magnetic]",
    ) as unknown as NodeListOf<HTMLElement>;

    let hasExclusionAlready = false;
    let visibleTimeout: ReturnType<typeof setTimeout>; // For show/hide delay

    // --- Event Handlers ---
    const handleMouseMove = (e: MouseEvent) => {
      showCursor();
      // Update target position for GSAP animation
      const targetX = stickPos.current
        ? stickPos.current.x -
          (stickPos.current.x - e.clientX) * stickAnimationAmount
        : e.clientX;
      const targetY = stickPos.current
        ? stickPos.current.y -
          (stickPos.current.y - e.clientY) * stickAnimationAmount
        : e.clientY;

      gsap.to(pos, {
        x: targetX,
        y: targetY,
        overwrite: true, // Overwrite previous animation like library
        ease: stickStatus.current ? stickAnimationEase : animationEase, // Use different ease for stick
        // duration: isVisible ? (stickStatus.current ? stickAnimationDuration : animationDuration) : 0, // Use different duration for stick
        onUpdate: () => {
          // Update velocity based on difference between REAL mouse and animated position
          vel.x = e.clientX - pos.x;
          vel.y = e.clientY - pos.y;
        },
        duration: stickStatus.current
          ? stickAnimationDuration
          : animationDuration,
      });
    };

    let isVisible = false;

    const showCursor = () => {
      if (isVisible || !cursor.current) return;
      isVisible = true;
      clearTimeout(visibleTimeout);
      gsap.to(cursor.current, { opacity: 1, duration: 0.3 });
    };

    const handleMouseEnter = () => {
      showCursor();
    };

    const handleMouseLeave = (e: MouseEvent) => {
      // Check if leaving the container (document body in this case)
      if (!e.relatedTarget && cursor.current) {
        isVisible = false;
        clearTimeout(visibleTimeout);
        gsap.to(cursor.current, { opacity: 0, duration: 0.3 }); // Library default hideTimeout is 300ms
        visibleTimeout = setTimeout(() => {
          // Optionally reset position when hidden
          // pos.x = -window.innerWidth;
          // pos.y = -window.innerHeight;
        }, 300);
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      let target = e.target as HTMLElement | null;
      while (target && target !== document.body) {
        // Assuming body is container
        if (e.relatedTarget instanceof Node && target.contains(e.relatedTarget))
          break;

        // --- Handle Data Attributes ---
        const dataset = target.dataset;
        const cursorState = dataset.cursor; // Example: data-cursor="-pointer"
        const cursorText = dataset.cursorText ?? dataset.cursorLabel;
        const cursorIcon = dataset.cursorIcon;
        const cursorIconColor = dataset.cursorIconColor;
        const cursorIconSize = dataset.cursorIconSize;
        const cursorIconStrokeWidth = dataset.iconStrokeWidth;
        const cursorSizeAttr = dataset.cursorSize;
        const cursorColor = dataset.cursorColor;
        const cursorBgImage = dataset.cursorBackgroundImage;
        const cursorStickTargetSelector = dataset.cursorStick; // Selector for stick target
        const cursorExclusion = dataset.cursorExclusion; // Check for exclusion trigger

        // State Changes (add/remove classes)
        if (cursorState && cursor.current) {
          cursor.current.classList.add(...cursorState.split(" "));
        }
        // Text
        if (cursorText && cursorInner.current) {
          setIconName(null);
          setCursorText(cursorText);
          gsap.to(cursorInner.current, {
            scale: 1,
            opacity: 1,
            duration: textAnimationDuration,
            ease: textAnimationEase,
          });
        }
        // Icon
        if (cursorIcon && cursorInner.current) {
          if (cursorIcon in ICONS) {
            setCursorText("");
            setIconName(cursorIcon as IconName);
            setIconColor(cursorIconColor ?? cursorInnerColor);
            setActiveIconSize(cursorIconSize ?? iconSize);
            setActiveIconStrokeWidth(cursorIconStrokeWidth);
            gsap.to(cursorInner.current, {
              scale: 1,
              opacity: 1,
              duration: textAnimationDuration,
              ease: textAnimationEase,
            });
          }
        }
        // Size
        const stateSize = cursorState?.split(" ").includes("view")
          ? Math.max(cursorSize, 62)
          : cursorState?.split(" ").includes("link")
            ? Math.max(cursorSize, 40)
            : undefined;
        const targetSize = cursorSizeAttr ?? stateSize;
        if (targetSize && cursor.current) {
          gsap.to(cursor.current, {
            width: targetSize,
            height: targetSize,
            duration: sizeAnimationDuration,
            ease: sizeAnimationEase,
          });
        }
        // Color
        if (cursorColor && cursor.current) {
          gsap.to(cursor.current, {
            backgroundColor: cursorColor,
            duration: colorAnimationDuration,
            ease: colorAnimationEase,
          });
        }
        // Background Image
        if (cursorBgImage && cursorInner.current && cursor.current) {
          hasExclusionAlready =
            cursor.current.style.mixBlendMode === "exclusion";
          cursor.current.style.mixBlendMode = "exclusion";
          cursor.current.style.backgroundColor = "transparent";
          gsap.to(cursorInner.current, {
            scale: 1,
            opacity: 1,
            background: `url("${cursorBgImage}") center center / cover`,
            duration: backgroundImageAnimationDuration,
            ease: backgroundImageAnimationEase,
          });
        }
        // Exclusion
        if (cursorExclusion !== undefined && cursor.current) {
          cursor.current.style.mixBlendMode = "exclusion";
          cursor.current.style.backgroundColor = exclusionBackgroundColor; // Use exclusion color
        }
        // Stick
        if (cursorStickTargetSelector !== undefined) {
          let stickTargetElement: HTMLElement | null = null;
          if (cursorStickTargetSelector) {
            // Try finding target relative to the hovered element first
            stickTargetElement = target.querySelector(
              cursorStickTargetSelector,
            );
            // Fallback: global query
            stickTargetElement ??= document.querySelector(
              cursorStickTargetSelector,
            );
          } else {
            // If data-cursor-stick has no value, stick to the element itself
            stickTargetElement = target;
          }

          if (stickTargetElement) {
            const rect = stickTargetElement.getBoundingClientRect();
            stickPos.current = {
              y: rect.top + rect.height / 2,
              x: rect.left + rect.width / 2,
            };
            stickStatus.current = true;
          }
        }

        target = target.parentElement; // Move up the DOM tree
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      let target = e.target as HTMLElement | null;
      while (target && target !== document.body) {
        if (e.relatedTarget instanceof Node && target.contains(e.relatedTarget))
          break;

        // --- Handle Data Attributes on Leave ---
        const dataset = target.dataset;
        const cursorState = dataset.cursor;
        const cursorText = dataset.cursorText ?? dataset.cursorLabel;
        const cursorIcon = dataset.cursorIcon;
        const cursorSizeAttr = dataset.cursorSize;
        const cursorColor = dataset.cursorColor;
        const cursorBgImage = dataset.cursorBackgroundImage;
        const cursorStickTargetSelector = dataset.cursorStick;
        const cursorExclusion = dataset.cursorExclusion;

        // State Changes
        if (cursorState && cursor.current) {
          cursor.current.classList.remove(...cursorState.split(" "));
        }
        // Text / Icon Reset
        if ((cursorText || cursorIcon) && cursorInner.current) {
          setCursorText("");
          setIconName(null);
          setIconColor(null);
          setActiveIconSize(undefined);
          setActiveIconStrokeWidth(undefined);
          gsap.to(cursorInner.current, {
            scale: 0,
            opacity: 0,
            duration: textAnimationDuration,
            ease: textAnimationEase,
          });
        }
        // Size Reset
        if ((cursorSizeAttr || cursorState) && cursor.current) {
          gsap.to(cursor.current, {
            width: cursorSize,
            height: cursorSize,
            duration: sizeAnimationDuration,
            ease: sizeAnimationEase,
          });
        }
        // Color Reset
        if (cursorColor && cursor.current) {
          gsap.to(cursor.current, {
            backgroundColor: cursorBackgrounColor,
            duration: colorAnimationDuration,
            ease: colorAnimationEase,
          });
        }
        // Background Image Reset
        if (cursorBgImage && cursorInner.current && cursor.current) {
          if (!hasExclusionAlready) {
            cursor.current.style.mixBlendMode = "";
            cursor.current.style.backgroundColor = cursorBackgrounColor;
          } else {
            cursor.current.style.backgroundColor = exclusionBackgroundColor; // Restore exclusion bg
          }
          gsap.to(cursorInner.current, {
            scale: 0,
            opacity: 0,
            background: ``,
            duration: backgroundImageAnimationDuration,
            ease: backgroundImageAnimationEase,
          });
        }
        // Exclusion Reset
        if (cursorExclusion !== undefined && cursor.current) {
          // Only reset if not leaving into another exclusion element
          const relatedTarget = e.relatedTarget as HTMLElement | null;
          if (!relatedTarget?.closest("[data-cursor-exclusion]")) {
            cursor.current.style.mixBlendMode = "";
            cursor.current.style.backgroundColor = cursorBackgrounColor;
          }
        }
        // Stick Reset
        if (cursorStickTargetSelector !== undefined) {
          stickStatus.current = false;
          stickPos.current = null;
        }

        target = target.parentElement;
      }
    };

    // Magnetic Effect (applied directly to magnetic elements, not the cursor itself)
    const handleMagneticMove = (e: MouseEvent) => {
      const target = e.currentTarget as HTMLElement; // Use currentTarget for the element listener is attached to
      const bound = target.getBoundingClientRect();
      gsap.to(target, {
        x:
          (e.clientX - bound.left - target.clientWidth / 2) *
          magneticAnimationAmount,
        y:
          (e.clientY - bound.top - target.clientHeight / 2) *
          magneticAnimationAmount,
        duration: magneticAnimationDuration,
        ease: magneticAnimationEase,
      });
    };
    const handleMagneticLeave = (e: MouseEvent) => {
      const target = e.currentTarget as HTMLElement;
      gsap.to(target, {
        x: 0,
        y: 0,
        duration: magneticAnimationDuration,
        ease: magneticAnimationEase,
      });
    };

    // --- Attach Listeners ---
    document.body.classList.add("has-cursor");
    document.body.addEventListener("mousemove", handleMouseMove, {
      passive: true,
    });
    document.body.addEventListener("mouseenter", handleMouseEnter, {
      passive: true,
    });
    document.body.addEventListener("mouseleave", handleMouseLeave, {
      passive: true,
    }); // Use body for leave detection

    // Use event delegation on body for hover effects if performance is concern,
    // otherwise attach directly as before. Direct attachment is simpler here.
    document.body.addEventListener("mouseover", handleMouseOver, {
      passive: true,
    });
    document.body.addEventListener("mouseout", handleMouseOut, {
      passive: true,
    });

    // Attach magnetic listeners directly
    magneticElements.forEach((el) => {
      el.addEventListener("mousemove", handleMagneticMove, { passive: true });
      el.addEventListener("mouseleave", handleMagneticLeave, { passive: true });
    });

    // The nodes this effect owns, captured now rather than read at teardown.
    const cursorNode = cursor.current;
    const cursorInnerNode = cursorInner.current;

    // --- Cleanup ---
    return () => {
      document.body.classList.remove("has-cursor");
      clearTimeout(visibleTimeout);
      document.body.removeEventListener("mousemove", handleMouseMove);
      document.body.removeEventListener("mouseenter", handleMouseEnter);
      document.body.removeEventListener("mouseleave", handleMouseLeave);
      document.body.removeEventListener("mouseover", handleMouseOver);
      document.body.removeEventListener("mouseout", handleMouseOut);

      magneticElements.forEach((el) => {
        el.removeEventListener("mousemove", handleMagneticMove);
        el.removeEventListener("mouseleave", handleMagneticLeave);
      });
      // Ensure GSAP animations are killed if component unmounts
      gsap.killTweensOf(pos);
      if (cursorNode) gsap.killTweensOf(cursorNode);
      if (cursorInnerNode) gsap.killTweensOf(cursorInnerNode);
      magneticElements.forEach((el) => gsap.killTweensOf(el));
    };
  }, [
    // Update dependencies
    animationDuration,
    animationEase,
    stickAnimationAmount,
    stickAnimationDuration,
    stickAnimationEase,
    sizeAnimationDuration,
    sizeAnimationEase,
    cursorSize,
    textAnimationDuration,
    textAnimationEase,
    colorAnimationDuration,
    colorAnimationEase,
    cursorBackgrounColor,
    exclusionBackgroundColor,
    backgroundImageAnimationDuration,
    backgroundImageAnimationEase,
    magneticAnimationAmount,
    magneticAnimationDuration,
    magneticAnimationEase,
    cursorInnerColor,
    iconSize,
    pos,
    vel,
    loop, // loop is included because its definition depends on props outside this effect
  ]);

  useTicker(loop);

  const Icon = iconName ? ICONS[iconName] : null;

  return (
    <div
      ref={cursor}
      id={"c-cursor"}
      className="c-cursor"
      aria-hidden="true"
      style={{
        width: cursorSize,
        height: cursorSize,
        background: cursorBackgrounColor,
      }}
    >
      <div
        style={{ color: cursorInnerColor }}
        ref={cursorInner}
        id={"c-cursorInner"}
        className="c-cursor__inner"
      >
        {Icon ? (
          <Icon
            size={activeIconSize ?? iconSize ?? cursorSize * 1.5}
            strokeWidth={activeIconStrokeWidth}
            stroke={iconColor ?? cursorInnerColor}
            className="c-cursor__inner-icon z-[9999]"
          />
        ) : (
          cursorText
        )}
      </div>
    </div>
  );
};
