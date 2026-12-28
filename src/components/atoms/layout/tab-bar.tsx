/* Hallmark · design-system: design.md
 *
 * Phones only: the places students go most, under the thumb. It steps aside while
 * the keyboard is open (see --tabbar-h in index.css). */

import AppLink from "@/components/atoms/links/app-link";
import { APP_PATHS } from "@/constants/path-config";
import { prefersReducedMotion } from "@/lib/motion";
import { usePins } from "@/lib/pins";
import { cn } from "@/lib/utils";
import { Bot, House, Menu, NotebookText, Search } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";

const LINKS = [
  { label: "Home", to: APP_PATHS.HOME, Icon: House, column: 0 },
  { label: "Notes", to: APP_PATHS.NOTES, Icon: NotebookText, column: 1 },
  { label: "Tex-GPT", to: APP_PATHS.TEX_GPT, Icon: Bot, column: 3 },
] as const;

const isAt = (pathname: string, to: string) =>
  to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

export default function TabBar({
  onSearch,
  onMenu,
}: {
  onSearch: () => void;
  onMenu: () => void;
}) {
  const { pathname } = useLocation();
  const active = LINKS.find(({ to }) => isAt(pathname, to));

  /* A new pin lands on Home, so Home answers. */
  const homeRef = useRef<HTMLSpanElement>(null);
  const pinCount = usePins().length;
  const lastCount = useRef(pinCount);
  useEffect(() => {
    if (pinCount > lastCount.current && !prefersReducedMotion()) {
      homeRef.current?.animate(
        [
          { transform: "none" },
          { transform: "translateY(-5px) scale(1.14)" },
          { transform: "none" },
        ],
        { duration: 420, delay: 120, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
      );
    }
    lastCount.current = pinCount;
  }, [pinCount]);

  const links = LINKS.map(({ label, to, Icon }) => (
    <AppLink
      key={to}
      to={to}
      // `flex` here replaces the `block` every AppLink starts with.
      className="tab flex"
      aria-current={active?.to === to ? "page" : undefined}
      onClick={() => {
        if (pathname === to) window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      <span ref={to === "/" ? homeRef : undefined}>
        <Icon aria-hidden="true" />
      </span>
      {label}
    </AppLink>
  ));

  return (
    <nav aria-label="Main" className="tab-bar md:hidden">
      <span
        aria-hidden="true"
        className={cn("tab-marker", !active && "opacity-0")}
        style={{ "--column": active?.column ?? 0 } as CSSProperties}
      />
      {links[0]}
      {links[1]}
      <button type="button" className="tab" onClick={onSearch}>
        <span>
          <Search aria-hidden="true" />
        </span>
        Search
      </button>
      {links[2]}
      <button type="button" className="tab" onClick={onMenu}>
        <span>
          <Menu aria-hidden="true" />
        </span>
        Menu
      </button>
    </nav>
  );
}
