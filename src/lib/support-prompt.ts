/* When the support card may appear.
 *
 * Only after NoteBot has been useful: three different items opened, or five
 * Tex-GPT answers. Closing it buys 30 quiet days, a third close ends it, and so
 * does any kind of support. Only counts are stored, on this device, never which
 * notes were opened. */

const STORAGE_KEY = "notebot-support-prompt";
const QUIET_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_CLOSES = 3;

export const ITEMS_BEFORE_ASKING = 3;
export const ANSWERS_BEFORE_ASKING = 5;

type State = {
  opened: number;
  closes: number;
  quietUntil: number;
  done: boolean;
};

const EMPTY: State = { opened: 0, closes: 0, quietUntil: 0, done: false };

function read(): State {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<State>) } : EMPTY;
  } catch {
    // Storage is blocked, so a "no" could not be remembered. Never ask.
    return { ...EMPTY, done: true };
  }
}

function write(next: Partial<State>) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...read(), ...next })
    );
  } catch {
    // Quota or private mode; read() errs on the side of not asking.
  }
}

export function mayAskForSupport() {
  const { done, quietUntil } = read();
  return !done && Date.now() >= quietUntil;
}

export const hasOpenedEnough = () => read().opened >= ITEMS_BEFORE_ASKING;

export function countOpenedItem() {
  if (mayAskForSupport()) write({ opened: read().opened + 1 });
}

export function closeSupportPrompt() {
  const closes = read().closes + 1;
  write({
    closes,
    opened: 0,
    quietUntil: Date.now() + QUIET_MS,
    done: closes >= MAX_CLOSES,
  });
}

export const endSupportPrompt = () => write({ done: true });
