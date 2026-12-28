/* Hallmark · design-system: design.md · enrichment: Tier-B authored 3D SVG
 *
 * The dimensional icon set — authored, chunky, glossy 3/4-view glyphs.
 *
 * Every icon follows the same build so the set reads as one family:
 *   1. a contact shadow (from <Glyph>), so it sits on the tile
 *   2. an extruded depth layer — the same silhouette, offset +2y, in `bodyDark`
 *   3. the body, on a two-stop gradient lit from the upper left
 *   4. white `paper` details, which stay light in both themes
 *   5. a `sheen` pass re-using the body's own path, for the gloss
 *
 * What differs per icon is the SILHOUETTE and the HUE. Nothing else.
 */

import { Glyph, type Fills, type GlyphProps } from "./glyph";

/* Hues spaced round the wheel so no two launcher neighbours collide.
 * Notes keeps the inherited NoteBot blue. */
export const ICON_HUE = {
  notes: 252, // brand blue
  labs: 195, // cyan
  qbank: 300, // violet
  syllabus: 85, // amber
  results: 150, // green
  submit: 35, // orange
  phoneBook: 12, // rose
  converter: 225, // azure
  jokes: 65, // yellow
  layers: 252,
  folder: 252,
} as const;

/* -- Notes: a bound notebook on top of another. */
export function NotesIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.notes}
      paint={(f: Fills) => (
        <>
          <rect x="17" y="7" width="35" height="44" rx="6" fill={f.bodyLight} />
          <rect x="11" y="13" width="36" height="44" rx="6" fill={f.bodyDark} />
          <rect x="11" y="11" width="36" height="44" rx="6" fill={f.body} />
          <path d="M19 11h-2a6 6 0 00-6 6v32a6 6 0 006 6h2z" fill={f.bodyDeep} />
          <rect x="11" y="11" width="36" height="44" rx="6" fill={f.sheen} />
          <rect x="24.5" y="19" width="17" height="3" rx="1.5" fill={f.paper} />
          <rect x="24.5" y="26" width="17" height="3" rx="1.5" fill={f.paper} />
          <rect x="24.5" y="33" width="10" height="3" rx="1.5" fill={f.paper} />
        </>
      )}
    />
  );
}

/* -- Lab Reports: a clipboard, checked off. */
export function LabReportsIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.labs}
      paint={(f: Fills) => (
        <>
          <rect x="11" y="12" width="42" height="45" rx="7" fill={f.bodyDark} />
          <rect x="11" y="10" width="42" height="45" rx="7" fill={f.body} />
          <rect x="11" y="10" width="42" height="45" rx="7" fill={f.sheen} />
          <rect x="17" y="17" width="30" height="32" rx="3" fill={f.paper} />
          <rect x="22.5" y="6" width="19" height="10" rx="3.5" fill={f.bodyDeep} />
          <path
            d="M24.5 34l5.2 5.2L40 28.5"
            fill="none"
            stroke={f.bodyDeep}
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    />
  );
}

/* -- Q-Bank: a neat deck of question cards. */
export function QBankIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.qbank}
      paint={(f: Fills) => (
        <>
          <rect x="21" y="6" width="32" height="42" rx="6" fill={f.bodyLight} />
          <rect x="16" y="9.5" width="33" height="43" rx="6" fill={f.bodyDeep} />
          <rect x="11" y="15" width="34" height="42" rx="6" fill={f.bodyDark} />
          <rect x="11" y="13" width="34" height="42" rx="6" fill={f.body} />
          <rect x="11" y="13" width="34" height="42" rx="6" fill={f.sheen} />
          <path
            d="M22.6 28.4a5.4 5.4 0 118.1 4.7c-1.9 1.1-2.7 2.2-2.7 4"
            fill="none"
            stroke={f.paper}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle cx="28" cy="43.4" r="2.4" fill={f.paper} />
        </>
      )}
    />
  );
}

/* -- Syllabus: an open book. */
const BOOK_COVER =
  "M5 15.5A4.5 4.5 0 019.5 11H25c3.5 0 6 1.5 7 4 1-2.5 3.5-4 7-4h15.5a4.5 4.5 0 014.5 4.5V48a4.5 4.5 0 01-4.5 4.5H39c-3.5 0-6 .8-7 2.5-1-1.7-3.5-2.5-7-2.5H9.5A4.5 4.5 0 015 48z";

export function SyllabusIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.syllabus}
      paint={(f: Fills) => (
        <>
          <g transform="translate(0 2)">
            <path d={BOOK_COVER} fill={f.bodyDark} />
          </g>
          <path d={BOOK_COVER} fill={f.body} />
          <path d={BOOK_COVER} fill={f.sheen} />
          <path d="M31 18C28 14.5 22 13 10 13v32.5c11 0 17 1.3 21 4.3z" fill={f.paperShade} />
          <path d="M33 18C36 14.5 42 13 54 13v32.5c-11 0-17 1.3-21 4.3z" fill={f.paper} />
          <g fill="none" stroke={f.bodyDeep} strokeWidth="2.6" strokeLinecap="round">
            <path d="M15.5 22c3.8.2 7 .8 10 1.9M15.5 29c3.8.2 7 .8 10 1.9M15.5 36c2.3.1 4.3.4 6 .8" />
            <path d="M48.5 22c-3.8.2-7 .8-10 1.9M48.5 29c-3.8.2-7 .8-10 1.9M48.5 36c-2.3.1-4.3.4-6 .8" />
          </g>
        </>
      )}
    />
  );
}

/* -- Results: a results sheet with its chart. */
export function ResultsIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.results}
      paint={(f: Fills) => (
        <>
          <rect x="7" y="12" width="50" height="43" rx="7" fill={f.bodyDark} />
          <rect x="7" y="10" width="50" height="43" rx="7" fill={f.body} />
          <rect x="7" y="10" width="50" height="43" rx="7" fill={f.sheen} />
          <rect x="13" y="16" width="38" height="31" rx="3" fill={f.paper} />
          <rect x="19" y="32" width="6" height="9.5" rx="1.5" fill={f.bodyLight} />
          <rect x="29" y="27" width="6" height="14.5" rx="1.5" fill={f.body} />
          <rect x="39" y="21.5" width="6" height="20" rx="1.5" fill={f.bodyDeep} />
        </>
      )}
    />
  );
}

/* -- Submit Notes: a page, and the upload it is for. */
const SHEET =
  "M11 13a6 6 0 016-6h17l13 13v29a6 6 0 01-6 6H17a6 6 0 01-6-6z";

export function SubmitIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.submit}
      paint={(f: Fills) => (
        <>
          <path d={SHEET} fill={f.bodyDark} transform="translate(0 2)" />
          <path d={SHEET} fill={f.body} />
          <path d={SHEET} fill={f.sheen} />
          <path d="M34 7v8a5 5 0 005 5h8z" fill={f.bodyLight} />
          <rect x="18" y="26" width="19" height="3" rx="1.5" fill={f.paper} />
          <rect x="18" y="33" width="13" height="3" rx="1.5" fill={f.paper} />
          <circle cx="44" cy="45" r="13.5" fill={f.paper} />
          <circle cx="44" cy="45" r="11" fill={f.bodyDeep} />
          <path
            d="M44 50.5V40M39.3 44.3L44 39.6l4.7 4.7"
            fill="none"
            stroke={f.paper}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    />
  );
}

/* -- Phone Book ---------------------------------------------------------
 * A handset. Requested over the book-and-avatar first pass. */
export function PhoneBookIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.phoneBook}
      paint={(f: Fills) => (
        <>
          <rect x="16" y="9" width="32" height="47" rx="9" fill={f.bodyDark} />
          <rect x="16" y="7" width="32" height="47" rx="9" fill={f.body} />
          {/* screen */}
          <rect x="20.5" y="14" width="23" height="30" rx="4" fill={f.paper} />
          {/* handset on the screen */}
          <path
            d="M26.4 21.6c-1.3 1.3-1.3 3.4 0 4.7l6.8 6.8c1.3 1.3 3.4 1.3 4.7 0l1.4-1.4a1.7 1.7 0 000-2.4l-2.6-2.6a1.7 1.7 0 00-2.4 0l-.9.9-3.5-3.5.9-.9a1.7 1.7 0 000-2.4l-2.6-2.6a1.7 1.7 0 00-2.4 0z"
            fill={f.bodyDeep}
          />
          {/* earpiece + home pill */}
          <rect x="28" y="9.6" width="8" height="2.2" rx="1.1" fill={f.bodyDeep} />
          <rect x="27" y="47" width="10" height="3" rx="1.5" fill={f.bodyDeep} />
          <rect x="16" y="7" width="32" height="47" rx="9" fill={f.sheen} />
        </>
      )}
    />
  );
}

/* -- Count Koto ---------------------------------------------------------
 * A calculator. Requested over the yarn-spool first pass. */
export function ConverterIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.converter}
      paint={(f: Fills) => (
        <>
          <rect x="13" y="9" width="38" height="47" rx="8" fill={f.bodyDark} />
          <rect x="13" y="7" width="38" height="47" rx="8" fill={f.body} />
          {/* display */}
          <rect x="18" y="12" width="28" height="11" rx="3.5" fill={f.paper} />
          <rect x="33" y="16" width="9" height="3" rx="1.5" fill={f.paperShade} />
          {/* keypad — the bottom-right key is a tall "=" in the light surface */}
          <g fill={f.bodyDeep}>
            <rect x="18" y="27.5" width="7" height="6" rx="2" />
            <rect x="28.5" y="27.5" width="7" height="6" rx="2" />
            <rect x="18" y="37" width="7" height="6" rx="2" />
            <rect x="28.5" y="37" width="7" height="6" rx="2" />
            <rect x="18" y="46.5" width="7" height="6" rx="2" />
            <rect x="28.5" y="46.5" width="7" height="6" rx="2" />
          </g>
          <rect x="39" y="27.5" width="7" height="25" rx="2.5" fill={f.bodyLight} />
          <rect x="13" y="7" width="38" height="47" rx="8" fill={f.sheen} />
        </>
      )}
    />
  );
}

/* -- Jokes --------------------------------------------------------------
 * A speech bubble with a face. */
const BUBBLE =
  "M14 10h36a8 8 0 018 8v17a8 8 0 01-8 8H32l-9.5 8.6V43H14a8 8 0 01-8-8V18a8 8 0 018-8z";

export function JokesIcon(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      hue={ICON_HUE.jokes}
      paint={(f: Fills) => (
        <>
          <g transform="translate(0 2)">
            <path d={BUBBLE} fill={f.bodyDark} />
          </g>
          <path d={BUBBLE} fill={f.body} />
          <circle cx="25" cy="24.5" r="3.5" fill={f.paper} />
          <circle cx="39" cy="24.5" r="3.5" fill={f.paper} />
          <path
            d="M23.5 32.5a9.6 9.6 0 0017 0"
            fill="none"
            stroke={f.paper}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path d={BUBBLE} fill={f.sheen} />
        </>
      )}
    />
  );
}

/* -- Level --------------------------------------------------------------
 * The level mark: a stack of books, one per year, resting on the ground plane —
 * so the stack's HEIGHT is the level. Level 4 also earns a mortarboard, which
 * carries the "final year" reading the plain stack can't.
 *
 * This replaced the 🧒 👦 🧑 🧑‍🎓 emoji, and then replaced a first attempt at
 * abstract slabs that read as anonymous bars rather than as books.
 */

/** Slight alternating offsets and widths, so the stack reads as hand-stacked. */
const BOOK_WIDTHS = [42, 37, 40, 34] as const;
const BOOK_NUDGE = [-1.5, 2, -1, 1.5] as const;

export function LevelIcon({
  count = 1,
  hue = ICON_HUE.layers,
  ...props
}: GlyphProps & { count?: number; hue?: number }) {
  const n = Math.min(Math.max(Math.round(count), 1), 4);
  const capped = n === 4;
  // tighten the pitch when the mortarboard needs headroom
  const pitch = capped ? 7.6 : 8.6;
  const BOOK_H = 9.4;

  return (
    <Glyph
      {...props}
      hue={hue}
      paint={(f: Fills) => (
        <>
          {capped ? (
            <>
              {/* mortarboard */}
              <path d="M32 4.5l16.5 6.6L32 17.7 15.5 11.1z" fill={f.bodyLight} />
              <path
                d="M24 14.1v4.3c0 2.1 3.6 3.4 8 3.4s8-1.3 8-3.4v-4.3l-8 3.2z"
                fill={f.bodyDeep}
              />
              {/* tassel */}
              <path
                d="M46.5 12v6.4"
                stroke={f.paper}
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="46.5" cy="20.4" r="2.1" fill={f.paper} />
            </>
          ) : null}

          {Array.from({ length: n }, (_, i) => {
            const top = 43 - i * pitch;
            const w = BOOK_WIDTHS[i];
            const x = 32 - w / 2 + BOOK_NUDGE[i];
            const isTop = i === n - 1;
            const cover = isTop ? f.body : f.bodyDeep;

            return (
              <g key={i}>
                <rect
                  x={x}
                  y={top + 2.6}
                  width={w}
                  height={BOOK_H}
                  rx="2.6"
                  fill={f.bodyDark}
                />
                <rect
                  x={x}
                  y={top}
                  width={w}
                  height={BOOK_H}
                  rx="2.6"
                  fill={cover}
                />
                {/* the page block, inset at the fore-edge */}
                <rect
                  x={x + w - 6.4}
                  y={top + 1.7}
                  width="4.6"
                  height={BOOK_H - 3.4}
                  rx="1.3"
                  fill={f.paper}
                />
                {isTop ? (
                  <rect
                    x={x}
                    y={top}
                    width={w}
                    height={BOOK_H}
                    rx="2.6"
                    fill={f.sheen}
                  />
                ) : null}
              </g>
            );
          })}
        </>
      )}
    />
  );
}

/* -- Folder -------------------------------------------------------------
 * Opens another page of the app. A sheet shows above the pocket, so it reads as
 * full rather than as a blue block. */
export function FolderIcon({
  hue = ICON_HUE.folder,
  ...props
}: GlyphProps & { hue?: number }) {
  return (
    <Glyph
      {...props}
      hue={hue}
      paint={(f: Fills) => (
        <>
          <path
            d="M8 17a6 6 0 016-6h10.5a4 4 0 013 1.4l3.2 3.6H50a6 6 0 016 6v20H8z"
            fill={f.bodyDeep}
          />
          <rect x="13" y="19" width="38" height="24" rx="3.5" fill={f.paper} />
          <rect x="18" y="22.4" width="17" height="2.4" rx="1.2" fill={f.paperShade} />
          <rect x="8" y="29" width="48" height="24" rx="7" fill={f.bodyDark} />
          <rect x="8" y="26.5" width="48" height="24" rx="7" fill={f.body} />
          <rect x="8" y="26.5" width="48" height="24" rx="7" fill={f.sheen} />
          <rect x="38" y="42" width="11" height="3" rx="1.5" fill={f.bodyLight} />
        </>
      )}
    />
  );
}

/* -- File ---------------------------------------------------------------
 * Opens in a new tab. A page with a turned corner, in the folder's lighting. */
export function FileIcon({
  hue = ICON_HUE.folder,
  ...props
}: GlyphProps & { hue?: number }) {
  return (
    <Glyph
      {...props}
      hue={hue}
      paint={(f: Fills) => (
        <>
          <path
            d="M13 13a6 6 0 016-6h20l12 12v31a6 6 0 01-6 6H19a6 6 0 01-6-6z"
            fill={f.bodyDark}
          />
          <path
            d="M13 11a6 6 0 016-6h20l12 12v31a6 6 0 01-6 6H19a6 6 0 01-6-6z"
            fill={f.body}
          />
          <path
            d="M16 11.5a3.5 3.5 0 013.5-3.5H38l10 10v29.5a3.5 3.5 0 01-3.5 3.5h-25a3.5 3.5 0 01-3.5-3.5z"
            fill={f.paper}
          />
          <path d="M38 8l10 10h-7a3 3 0 01-3-3z" fill={f.bodyLight} />
          <rect x="22" y="24" width="20" height="3.6" rx="1.8" fill={f.body} />
          <rect x="22" y="31.5" width="20" height="3.6" rx="1.8" fill={f.paperShade} />
          <rect x="22" y="39" width="12" height="3.6" rx="1.8" fill={f.paperShade} />
        </>
      )}
    />
  );
}
