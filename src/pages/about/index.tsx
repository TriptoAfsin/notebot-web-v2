/* Hallmark · macrostructure: Graphic novel (story variant) · design-system: design.md
 *
 * How NoteBot started, told as an inked comic that runs from night to morning,
 * then the live request total and a way to help. Dates and counts come from the
 * first NoteBot site, the engine's git history and the analytics API.
 *
 * This component is also rendered to static HTML at build time (see
 * scripts/prerender-about.mjs), so it must render without a browser: no window
 * or localStorage outside an effect.
 */

import {
  GithubMark,
  GooglePlayMark,
  MessengerMark,
} from "@/components/atoms/icons/brand-marks";
import AppLink from "@/components/atoms/links/app-link";
import { Breadcrumbs } from "@/components/molecules/page-shell";
import { Button } from "@/components/ui/button";
import { ABOUT_META } from "@/constants/about";
import { APP_CONFIG } from "@/constants/app-config";
import { APP_PATHS } from "@/constants/path-config";
import { useGithubStars } from "@/hooks/networking/content/github-stars";
import { cn } from "@/lib/utils";
import { Globe, HandHeart, Star, Upload } from "lucide-react";
import { useEffect, useLayoutEffect, type ReactNode } from "react";

import "./about.css";
import HowItWorks from "./how-it-works";
import RequestStats from "./request-stats";
import RollingNumber from "./rolling-number";
import { TECH_MARKS } from "./tech-marks";

function Panel({
  image,
  alt,
  focus,
  width = "full",
  caption = "left",
  camera = "push",
  priority = false,
  overlay,
  children,
}: {
  image: string;
  alt: string;
  /** object-position, so the subject survives the phone crop. */
  focus: string;
  width?: "full" | "narrow" | "wide";
  caption?: "left" | "right";
  /** How the view moves through the drawing as the scene is scrolled. */
  camera?: "push" | "pull" | "left" | "right";
  priority?: boolean;
  overlay?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={cn("story-scene", `story-scene-${width}`)}
      data-camera={camera}
    >
      <figure className={cn("story-panel", `story-panel-${width}`)}>
        <div className="story-art">
          <img
            src={`/story/${image}-1280.webp`}
            srcSet={`/story/${image}-720.webp 720w, /story/${image}-1280.webp 1280w`}
            sizes={
              width === "full"
                ? "(min-width: 1440px) 1392px, 100vw"
                : "(min-width: 768px) 58vw, 100vw"
            }
            width={1280}
            height={800}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
            style={{ objectPosition: focus, transformOrigin: focus }}
          />
        </div>
        {overlay}
        <figcaption className={cn("story-caption", `story-caption-${caption}`)}>
          {children}
        </figcaption>
      </figure>
    </div>
  );
}

const PLACES = [
  {
    label: "Google Play",
    meta: "The Android app",
    href: APP_CONFIG.appLink,
    image: "on-android",
    icon: <GooglePlayMark className="h-5 w-5" />,
  },
  {
    label: "Messenger",
    meta: "Where it all began",
    href: APP_CONFIG.botLink,
    image: "on-messenger",
    icon: <MessengerMark className="h-5 w-5" />,
  },
  {
    label: "AI assistants",
    meta: "Ask Claude or ChatGPT, over MCP",
    href: APP_CONFIG.mcpLink,
    image: "on-assistants",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <path d={TECH_MARKS.modelcontextprotocol} />
      </svg>
    ),
  },
] as const;

function StarCount() {
  const { data: stars } = useGithubStars();
  return typeof stars === "number" ? <> ({stars})</> : null;
}

/** The page's content, shared by the route and the build-time prerender. */
export function AboutStory() {
  return (
    <div className="about-story">
      <section className="story" aria-labelledby="story-title">
        <div className="story-head">
          <Breadcrumbs
            trail={[
              { label: "Home", href: APP_PATHS.HOME },
              { label: "About" },
            ]}
          />
          <h1 id="story-title">It started because someone overslept</h1>
          <p className="story-lede">
            NoteBot is a free, student-run archive of BUTEX class notes, lab
            reports, question papers and syllabi. It’s on the web, Android and
            Messenger, and inside AI assistants.
          </p>
        </div>

        <div className="story-page">
          <Panel
            image="asleep"
            alt="A student asleep on his desk at night, his phone lit up beside him."
            focus="22% 88%"
            caption="right"
            priority
            overlay={
              <div className="story-message">
                <p lang="bn">কাল পরীক্ষা, নোট আছে?</p>
                <span>Seen</span>
              </div>
            }
          >
            <p>
              Tripto studied at BUTEX. He was, in his own words, a big fan of
              sleeping at inappropriate times.
            </p>
          </Panel>

          <Panel
            image="left-behind"
            camera="left"
            alt="He watches his classmates walk off down a corridor with their notes."
            focus="88% 12%"
            width="narrow"
          >
            <h2>The notes existed. They were always with someone else.</h2>
          </Panel>

          <Panel
            image="first-bot"
            alt="On a rainy night, sitting on a dormitory bed, he smiles at his phone."
            focus="50% 12%"
            width="wide"
          >
            <h2>So he built someone who never sleeps</h2>
            <p>
              <time dateTime="2018-09-08">8 September 2018.</time> You messaged
              a bot on Messenger, and it sent you the notes.
            </p>
          </Panel>

          <Panel
            image="batches"
            camera="pull"
            alt="Four students gather around their phones in a sunlit corridor."
            focus="62% 12%"
          >
            <h2>Then the batches found out</h2>
            <p>
              5,100+ users. 1,500+ notes. 500+ lab reports. Batch 45 helped with
              the syllabus and the phonebook. The tagline was{" "}
              <span lang="bn">জীবনের জন্য চোথা</span>: crib notes for life.
            </p>
          </Panel>

          <Panel
            image="paper-walls"
            camera="pull"
            alt="Exhausted, he rubs his eyes behind a laptop, walled in by stacks of paper."
            focus="47% 12%"
            caption="right"
          >
            <h2>
              <span className="story-figure">
                <RollingNumber value={44_908} />
              </span>{" "}
              lines of code, all typed in by hand
            </h2>
            <p>
              By then every note was a line of JavaScript, spread over 2,043
              files. Adding one PDF took a developer, a commit and a deploy.
            </p>
          </Panel>

          <Panel
            image="whiteboard"
            camera="right"
            alt="At dawn he draws the new system on a large board: boxes joined by arrows."
            focus="68% 12%"
          >
            <h2>In 2026, we started over</h2>
            <p>
              Those files became one database, and everything runs on it: the
              website, the Android app, the Messenger bot, and an MCP server
              that lets AI assistants find notes too.
            </p>
          </Panel>

          <HowItWorks />
        </div>
      </section>

      <RequestStats />

      <section className="story-page" aria-label="How to help">
        <Panel
          image="handover"
          camera="push"
          alt="A senior student hands a notebook to a junior on the campus lawn."
          focus="55% 12%"
        >
          <h2>Tonight, someone else has an exam tomorrow</h2>
          <p>
            Every note here came from a student who didn’t keep it to
            themselves.
          </p>
          <Button asChild className="mt-md h-11">
            <a
              href={APP_CONFIG.submitLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Upload aria-hidden="true" />
              Submit your notes
            </a>
          </Button>
          <div className="story-help">
            <a
              href={APP_CONFIG.support.github}
              target="_blank"
              rel="noopener noreferrer"
              className="story-star"
            >
              <Star aria-hidden="true" />
              <span>
                Star on GitHub
                <StarCount />
              </span>
            </a>
            <AppLink to={APP_PATHS.SUPPORTERS}>
              <HandHeart aria-hidden="true" />
              <span>Other ways to help</span>
            </AppLink>
          </div>
        </Panel>
      </section>

      <section
        className="story-measure story-founder"
        aria-labelledby="founder-title"
      >
        <img
          src="/story/founder-1280.webp"
          srcSet="/story/founder-720.webp 720w, /story/founder-1280.webp 1280w"
          sizes="(min-width: 768px) 520px, 100vw"
          width={1280}
          height={800}
          alt="Illustration of the founder at a desk, two monitors in front of a city at dawn."
          loading="lazy"
          decoding="async"
        />
        <div>
          <h2 id="founder-title" className="text-title-lg font-bold">
            {APP_CONFIG.founder.name}
          </h2>
          <p className="text-muted-foreground">
            Founder, product and AI engineer in Dhaka
          </p>
          <p className="mt-md">
            Tripto started NoteBot in 2018 as a Messenger bot that sent lecture
            notes to classmates. Eight years later it is still a side project,
            and Tripto still builds and runs all of it.
          </p>
          <blockquote>
            “I’ve been building products since my first year of university, and
            I still care most about the person on the other side of the screen.”
          </blockquote>
          <div className="story-founder-links">
            <a
              href={APP_CONFIG.founder.web}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Globe aria-hidden="true" />
              <span>triptex.me</span>
            </a>
            <a
              href={APP_CONFIG.founder.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubMark aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </section>

      <section className="story-measure" aria-labelledby="places-title">
        <h2 id="places-title" className="mb-md text-title font-bold">
          Find NoteBot elsewhere
        </h2>
        <ul className="story-places">
          {PLACES.map((place) => (
            <li key={place.href}>
              <a
                href={place.href}
                target="_blank"
                rel="noopener noreferrer"
                className="story-place surface-interactive"
              >
                <img
                  src={`/story/${place.image}-720.webp`}
                  width={720}
                  height={405}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <span className="flex min-w-0 items-center gap-sm p-md">
                  <span className="shrink-0 text-signal">{place.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-medium text-foreground">
                      {place.label}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {place.meta}
                    </span>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function AboutPage() {
  // The static copy from the prerender steps aside in the same frame the live
  // page lands, so nothing flashes or shifts.
  useLayoutEffect(() => {
    document.getElementById("prerendered")?.remove();
  }, []);

  useEffect(() => {
    document.title = ABOUT_META.title;
    return () => {
      document.title = APP_CONFIG.name;
    };
  }, []);

  return <AboutStory />;
}
