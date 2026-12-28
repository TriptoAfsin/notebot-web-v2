/* How NoteBot works today, as a diagram you can play.
 *
 * Every box is a service that really runs. Pick a journey and it lights up one
 * step at a time; tap a step to jump to it, or a box to read what it does.
 *
 * All three journeys are in the HTML as ordered lists, so the page explains
 * itself without JavaScript. The wires and the moving dot are drawn on top once
 * the boxes have been measured, which keeps one set of markup for every width. */

import { cn } from "@/lib/utils";
import { RotateCcw, Sparkles, UserCheck } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { TECH_MARKS } from "./tech-marks";

type NodeId =
  | "web" | "android" | "messenger" | "assistant"
  | "mcp" | "engine" | "analytics"
  | "redis" | "postgres" | "drive"
  | "form" | "n8n" | "sorter" | "person";

type Tech = {
  name: string;
  tech: string;
  about: string;
  mark: keyof typeof TECH_MARKS | "sparkles" | "person";
};

const NODES: Record<NodeId, Tech> = {
  web: { name: "Website", tech: "React", mark: "react", about: "Opens in any browser, and keeps what you have already loaded for offline." },
  android: { name: "Android app", tech: "Flutter", mark: "flutter", about: "Back on Google Play in 2026, after four years away." },
  messenger: { name: "Messenger", tech: "Bot", mark: "messenger", about: "Where NoteBot started in 2018. Still answering." },
  assistant: { name: "AI assistants", tech: "Claude, ChatGPT", mark: "sparkles", about: "Ask in plain words, and get real links to notes." },
  mcp: { name: "MCP server", tech: "TypeScript", mark: "modelcontextprotocol", about: "Gives AI assistants read-only tools to search notes, labs and question banks." },
  engine: { name: "Engine", tech: "Bun and Express", mark: "bun", about: "The one API behind the website, the app, the bot and the MCP server." },
  analytics: { name: "Analytics", tech: "Go", mark: "go", about: "Counts requests. The big number further down comes from here." },
  redis: { name: "Cache", tech: "Redis", mark: "redis", about: "Remembers recent answers, so the next student doesn’t wait." },
  postgres: { name: "Database", tech: "PostgreSQL", mark: "postgresql", about: "Every level, subject, topic and note, in one place." },
  drive: { name: "Files", tech: "Google Drive", mark: "googledrive", about: "Where the PDFs themselves are kept." },
  form: { name: "Submit form", tech: "Google Forms", mark: "googleforms", about: "Anyone can send in notes with a short form." },
  n8n: { name: "Collector", tech: "n8n", mark: "n8n", about: "Runs once a week and saves a safe copy of each new file." },
  sorter: { name: "Sorter", tech: "AI agent", mark: "sparkles", about: "Suggests the level, subject and topic for each note." },
  person: { name: "Reviewer", tech: "A human", mark: "person", about: "Nothing goes live until a person says yes." },
};

const GROUPS: ReadonlyArray<{ id: string; label: string; nodes: NodeId[] }> = [
  { id: "ask", label: "Where students ask", nodes: ["web", "android", "messenger", "assistant"] },
  { id: "answer", label: "What answers", nodes: ["mcp", "engine", "analytics"] },
  { id: "keep", label: "Where notes live", nodes: ["redis", "postgres", "drive"] },
  { id: "add", label: "How new notes get in", nodes: ["form", "n8n", "sorter", "person"] },
];

type Step = { at: NodeId[]; text: string };

const JOURNEYS: ReadonlyArray<{ id: string; label: string; steps: Step[] }> = [
  {
    id: "open",
    label: "Open a note",
    steps: [
      { at: ["web", "android", "messenger"], text: "You pick a subject on the website, the app or Messenger." },
      { at: ["engine"], text: "All three ask the same engine." },
      { at: ["redis"], text: "It checks the cache first. If the answer is there, you get it right away." },
      { at: ["postgres"], text: "If not, it reads the database and remembers the answer." },
      { at: ["drive"], text: "You tap a note, and the file opens from Google Drive." },
    ],
  },
  {
    id: "ask",
    label: "Ask an AI",
    steps: [
      { at: ["assistant"], text: "You ask Claude or ChatGPT for Math-I notes." },
      { at: ["mcp"], text: "The assistant calls NoteBot’s MCP server." },
      { at: ["engine"], text: "The server asks the same engine as everyone else." },
      { at: ["postgres"], text: "The engine finds the matching notes." },
      { at: ["assistant"], text: "The assistant replies with real links, not guesses." },
    ],
  },
  {
    id: "send",
    label: "Send a note",
    steps: [
      { at: ["form"], text: "You send in your notes with a short form." },
      { at: ["n8n"], text: "Once a week, a collector picks up what’s new." },
      { at: ["drive"], text: "It saves a safe copy, so links don’t die." },
      { at: ["sorter"], text: "AI suggests the right subject and topic." },
      { at: ["person"], text: "A person checks it and approves." },
      { at: ["postgres"], text: "It’s in the database, and live everywhere." },
    ],
  },
];

const STEP_MS = 1900;

const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function Mark({ mark }: { mark: Tech["mark"] }) {
  if (mark === "sparkles") return <Sparkles strokeWidth={1.75} aria-hidden="true" />;
  if (mark === "person") return <UserCheck strokeWidth={1.75} aria-hidden="true" />;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={TECH_MARKS[mark]} />
    </svg>
  );
}

type Box = { x: number; y: number; w: number; h: number };

/** A curve between the two sides that face each other. */
function wire(a: Box, b: Box) {
  const [ax, ay, bx, by] = [a.x + a.w / 2, a.y + a.h / 2, b.x + b.w / 2, b.y + b.h / 2];
  const gapX = Math.abs(bx - ax) - (a.w + b.w) / 2;
  if (gapX > 0) {
    const dir = Math.sign(bx - ax);
    const [x1, x2] = [ax + (dir * a.w) / 2, bx - (dir * b.w) / 2];
    const bend = Math.max(16, Math.abs(x2 - x1) / 2) * dir;
    return `M${x1} ${ay} C${x1 + bend} ${ay} ${x2 - bend} ${by} ${x2} ${by}`;
  }
  const dir = Math.sign(by - ay) || 1;
  const [y1, y2] = [ay + (dir * a.h) / 2, by - (dir * b.h) / 2];
  const bend = Math.max(8, Math.abs(y2 - y1) / 2) * dir;
  return `M${ax} ${y1} C${ax} ${y1 + bend} ${bx} ${y2 - bend} ${bx} ${y2}`;
}

export default function HowItWorks() {
  const rootRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Partial<Record<NodeId, Box>>>({});
  const [journeyId, setJourneyId] = useState(JOURNEYS[0].id);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<NodeId | null>(null);

  const journey = JOURNEYS.find(j => j.id === journeyId) ?? JOURNEYS[0];
  const last = journey.steps.length - 1;

  // Measure the boxes, and again whenever the layout changes.
  useBrowserLayoutEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const measure = () => {
      const origin = map.getBoundingClientRect();
      const next: Partial<Record<NodeId, Box>> = {};
      map.querySelectorAll<HTMLElement>("[data-node]").forEach(el => {
        const r = el.getBoundingClientRect();
        next[el.dataset.node as NodeId] = {
          x: r.left - origin.left,
          y: r.top - origin.top,
          w: r.width,
          h: r.height,
        };
      });
      setBoxes(next);
    };
    measure();
    if (!("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(measure);
    observer.observe(map);
    return () => observer.disconnect();
  }, []);

  // Play the first journey once, when the diagram is properly on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setPlaying(true);
      },
      { rootMargin: "-35% 0px -35% 0px" }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep(step + 1), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, step, last]);

  const play = (id: string) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setJourneyId(id);
    setPicked(null);
    setStep(0);
    setPlaying(!calm);
  };

  const reached = new Set(journey.steps.slice(0, step + 1).flatMap(s => s.at));
  const here = new Set(journey.steps[step].at);
  const wires = journey.steps.slice(1).flatMap((to, i) =>
    journey.steps[i].at.flatMap(from => {
      const [a, b] = [boxes[from], boxes[to.at[0]]];
      return a && b
        ? [{ key: `${journeyId}-${i}-${from}`, d: wire(a, b), on: i < step }]
        : [];
    })
  );
  const dot = boxes[journey.steps[step].at[0]];

  return (
    <section
      ref={rootRef}
      className="story-tech"
      aria-labelledby="how-title"
    >
      <div className="story-tech-head">
        <h2 id="how-title">How it works today</h2>
        <p>Follow a note through the system, or tap any box to see what it does.</p>
        <div role="group" aria-label="Choose a journey" className="story-tech-tabs">
          {JOURNEYS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === journeyId}
              onClick={() => play(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div ref={mapRef} className="story-map">
        <svg className="story-wires" aria-hidden="true">
          {wires.map(({ key, d, on }) => (
            <path key={key} d={d} data-on={on} />
          ))}
        </svg>
        {GROUPS.map(group => (
          <div key={group.id} className={cn("story-group", `story-group-${group.id}`)}>
            <h3>{group.label}</h3>
            <div>
              {group.nodes.map(id => (
                <button
                  key={id}
                  type="button"
                  data-node={id}
                  data-state={here.has(id) ? "here" : reached.has(id) ? "reached" : "idle"}
                  aria-pressed={picked === id}
                  onClick={() => {
                    setPlaying(false);
                    setPicked(picked === id ? null : id);
                  }}
                >
                  <Mark mark={NODES[id].mark} />
                  <span>
                    <b>{NODES[id].name}</b>
                    <small>{NODES[id].tech}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {dot ? (
          <span
            className="story-packet"
            aria-hidden="true"
            style={{ transform: `translate(${dot.x + dot.w - 9}px, ${dot.y - 7}px)` }}
          />
        ) : null}
        {/* Phones only: the step list sits below the boxes there, so the current
            step (or the tapped box) rides along the bottom of the screen. */}
        <p className="story-now" aria-hidden="true">
          {picked ? (
            <>
              <b>{NODES[picked].name}.</b> {NODES[picked].about}
            </>
          ) : (
            <>
              <b>{step + 1}</b> {journey.steps[step].text}
            </>
          )}
        </p>
      </div>

      <div className="story-tech-side">
        {JOURNEYS.map(({ id, label, steps }) => (
          <ol key={id} aria-label={label} hidden={id !== journeyId}>
            {steps.map(({ text }, i) => (
              <li key={text}>
                <button
                  type="button"
                  aria-current={id === journeyId && i === step ? "step" : undefined}
                  data-done={id === journeyId && i < step}
                  onClick={() => {
                    setPlaying(false);
                    setPicked(null);
                    setStep(i);
                  }}
                >
                  <span aria-hidden="true">{i + 1}</span>
                  {text}
                </button>
              </li>
            ))}
          </ol>
        ))}
        <button type="button" className="story-replay" onClick={() => play(journeyId)}>
          <RotateCcw aria-hidden="true" />
          Play again
        </button>
        <p className="story-about-node" aria-live="polite">
          {picked ? (
            <>
              <b>{NODES[picked].name}.</b> {NODES[picked].about}
            </>
          ) : null}
        </p>
      </div>
    </section>
  );
}
