/* Facts on /about that no public API serves yet, with the month they were read.
 *
 * REQUEST_SNAPSHOT is only the starting value: it is what the prerendered page
 * says and what an offline visitor sees. The live total replaces it on load. */

export const REQUEST_SNAPSHOT = { app: 4_943_805, bot: 632_972 } as const;
export const PHYSICS_1_SNAPSHOT = 282_721;

/** Read from the CMS. Update the numbers and the month together. */
export const ARCHIVE_FACTS = {
  notes: 2_338,
  appUsers: 7_564,
  asOf: "September 2026",
} as const;

export const ABOUT_META = {
  url: "https://butexnotebot.com/about",
  title: "About NoteBot: the story behind the free BUTEX notes archive",
  description:
    "NoteBot is a free, student-run archive of BUTEX class notes, lab reports, question papers and syllabi. It started in 2018 because someone overslept.",
  image: "https://butexnotebot.com/story/asleep-1280.webp",
} as const;
