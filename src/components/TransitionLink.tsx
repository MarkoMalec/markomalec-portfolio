"use client";

import Link from "next/link";
import type { ComponentPropsWithoutRef, MouseEvent } from "react";

import { useRouteNavigate } from "~/lib/routeTransition";

type TransitionLinkProps = Omit<
  ComponentPropsWithoutRef<typeof Link>,
  "href"
> & {
  href: string;
};

/**
 * An internal link that lets the curtain go first.
 *
 * It is a real `next/link`, so it prefetches, and a modified click — new tab,
 * new window, a middle button — still does what the browser promises. Only the
 * plain left click is taken over, and only long enough to cover the screen.
 * A handler that has already called `preventDefault` keeps its own behaviour:
 * that is how the nav's in-page section links stay in-page.
 */
export default function TransitionLink({
  href,
  onClick,
  ...rest
}: TransitionLinkProps) {
  const navigate = useRouteNavigate();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (!navigate || event.defaultPrevented) return;
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (rest.target && rest.target !== "_self") return;

    event.preventDefault();
    navigate(href);
  };

  return <Link href={href} onClick={handleClick} {...rest} />;
}
