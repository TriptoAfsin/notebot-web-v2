/* Hallmark · design-system: design.md
 *
 * The support card. One look in both modes, night blue with an amber button, to
 * match its picture. It sizes itself by the space it is given: picture on top on
 * a phone, at the side from 660px, so the same card floats over a notes page and
 * sits inside a Tex-GPT chat. */

import { GithubMark } from "@/components/atoms/icons/brand-marks";
import AppLink from "@/components/atoms/links/app-link";
import { APP_CONFIG } from "@/constants/app-config";
import { APP_PATHS } from "@/constants/path-config";
import { closeSupportPrompt, endSupportPrompt } from "@/lib/support-prompt";
import {
  ChevronDown,
  Coffee,
  MessageCircle,
  Server,
  Smartphone,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import "./support-card.css";

const THANKS_MS = 5000;

const COSTS = [
  { Icon: Server, name: "Servers", detail: "5.5 million requests since June 2024" },
  { Icon: MessageCircle, name: "The bots", detail: "Notes on Messenger, day and night" },
  { Icon: Smartphone, name: "App store fees", detail: "Keeping the Android app available" },
] as const;

export default function SupportCard({
  title,
  body,
  escapable = false,
  onGone,
}: {
  title: string;
  body: string;
  /** Esc closes it. Only for the floating card; in a chat Esc means other things. */
  escapable?: boolean;
  onGone: () => void;
}) {
  const id = useId();
  const thanksRef = useRef<HTMLParagraphElement>(null);
  const [thanks, setThanks] = useState<string | null>(null);
  const [showCosts, setShowCosts] = useState(false);

  const close = useCallback(() => {
    // Already answered: this only tidies the thank-you away.
    if (!thanks) closeSupportPrompt();
    onGone();
  }, [thanks, onGone]);

  const finish = (message: string) => {
    endSupportPrompt();
    setThanks(message);
  };

  useEffect(() => {
    if (!thanks) return;
    thanksRef.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(onGone, THANKS_MS);
    return () => window.clearTimeout(timer);
  }, [thanks, onGone]);

  useEffect(() => {
    if (!escapable) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // An open menu or search palette gets the first Esc.
      if (event.key !== "Escape" || document.querySelector('[role="dialog"]')) {
        return;
      }
      close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [escapable, close]);

  const helped = () => finish("Thank you");

  return (
    <aside className="support-card" aria-labelledby={`${id}-title`}>
      <picture className="support-card-art">
        <source media="(min-width: 692px)" srcSet="/story/support-tall.webp" />
        <img
          src="/story/support-wide.webp"
          width={960}
          height={320}
          alt=""
          decoding="async"
        />
      </picture>

      <button
        type="button"
        className="support-card-close"
        aria-label="Not now"
        onClick={close}
      >
        <X aria-hidden="true" />
      </button>

      {thanks ? (
        <p ref={thanksRef} tabIndex={-1} className="support-card-body">
          <b id={`${id}-title`}>{thanks}</b>
          We won’t ask again.
        </p>
      ) : (
        <div className="support-card-body">
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{body}</p>

          <div className="support-card-ways">
            <a
              href={APP_CONFIG.support.supportKori}
              target="_blank"
              rel="noopener noreferrer"
              onClick={helped}
            >
              <Coffee aria-hidden="true" />
              Tip in taka on SupportKori
            </a>
            <a
              href={APP_CONFIG.support.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={helped}
            >
              <GithubMark />
              Give a star
            </a>
            <a
              href={APP_CONFIG.submitLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={helped}
            >
              <Upload aria-hidden="true" />
              Share notes
            </a>
          </div>

          <div className="support-card-foot">
            <button
              type="button"
              className="support-card-link"
              onClick={() => finish("You helped keep this free")}
            >
              I’ve already supported
            </button>
            <button
              type="button"
              aria-expanded={showCosts}
              aria-controls={`${id}-costs`}
              onClick={() => setShowCosts(!showCosts)}
            >
              Where it goes
              <ChevronDown aria-hidden="true" />
            </button>
          </div>

          <div id={`${id}-costs`} className="support-card-costs" hidden={!showCosts}>
            <ul>
              {COSTS.map(({ Icon, name, detail }) => (
                <li key={name}>
                  <Icon strokeWidth={1.75} aria-hidden="true" />
                  <b>{name}</b>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
            <p>
              Supporters are thanked on a{" "}
              <AppLink to={APP_PATHS.SUPPORTERS} className="support-card-link inline">
                public wall
              </AppLink>
              , by name or anonymously. You can also use{" "}
              <a
                href={APP_CONFIG.support.patreon}
                target="_blank"
                rel="noopener noreferrer"
                className="support-card-link"
                onClick={helped}
              >
                Patreon
              </a>
              .
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
