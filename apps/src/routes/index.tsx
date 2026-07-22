import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quiet Hours — one prompt a day" },
      {
        name: "description",
        content:
          "A calm daily journal. One prompt, one answer, then locked for 20 hours.",
      },
      { property: "og:title", content: "Quiet Hours" },
      {
        property: "og:description",
        content: "One prompt a day. Then it goes quiet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuietHours,
});

const LOCK_MS = 20 * 60 * 60 * 1000;

const PROMPTS = [
  "What's one small thing you noticed today?",
  "What are you carrying that isn't yours?",
  "Where did your attention go today?",
  "What felt honest today?",
  "What did you avoid, and why?",
  "What surprised you?",
  "What do you want less of tomorrow?",
  "What's a thought you kept returning to?",
  "Who came to mind today?",
  "What did your body tell you today?",
  "What felt like enough?",
  "What's one thing you'd rather not admit?",
  "What made you pause?",
  "What are you quietly proud of?",
  "What would you tell yesterday's you?",
];

type Entry = { id: string; prompt: string; text: string; createdAt: number };

const ENTRIES_KEY = "quiet-hours.entries.v1";
const PROMPT_INDEX_KEY = "quiet-hours.prompt-index.v1";
const THEME_KEY = "quiet-hours.theme.v1";

function loadEntries(): Entry[] {
  try {
    const raw = localStorage.getItem(ENTRIES_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Entry[];
  } catch {
    return [];
  }
}

function formatCountdown(ms: number) {
  if (ms <= 0) return "0h 0m";
  const totalMinutes = Math.ceil(ms / 60000);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${m}m`;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type View = "prompt" | "confirmation" | "locked" | "archive";
type Theme = "light" | "dark" | "system";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  const resolved = theme === "system" ? getSystemTheme() : theme;
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

function loadTheme(): Theme {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    /* ignore */
  }
  return "system";
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore */
  }
}

function QuietHours() {
  const [hydrated, setHydrated] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [view, setView] = useState<View>("prompt");
  const [text, setText] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [archiveUnlocked, setArchiveUnlocked] = useState(false);
  const holdTimer = useRef<number | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const [theme, setTheme] = useState<Theme>("system");

  // Hydrate from localStorage on client
  useEffect(() => {
    const loaded = loadEntries();
    setEntries(loaded);
    const last = loaded[loaded.length - 1];
    if (last && Date.now() - last.createdAt < LOCK_MS) {
      setView("locked");
    }
    const initialTheme = loadTheme();
    setTheme(initialTheme);
    applyTheme(initialTheme);
    setHydrated(true);
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  function cycleTheme() {
    const next: Theme = theme === "system" ? "dark" : theme === "dark" ? "light" : "system";
    setTheme(next);
    saveTheme(next);
    applyTheme(next);
  }

  // Tick every 30s while locked
  useEffect(() => {
    if (view !== "locked") return;
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [view]);

  // When lock elapses, return to prompt
  const lastEntry = entries[entries.length - 1];
  const unlockAt = lastEntry ? lastEntry.createdAt + LOCK_MS : 0;
  const remaining = unlockAt - now;

  useEffect(() => {
    if (view === "locked" && remaining <= 0) {
      setView("prompt");
    }
  }, [view, remaining]);

  const todaysPrompt = useMemo(() => {
    if (!hydrated) return PROMPTS[0];
    let idx = 0;
    try {
      const raw = localStorage.getItem(PROMPT_INDEX_KEY);
      idx = raw ? parseInt(raw, 10) || 0 : 0;
    } catch {
      idx = 0;
    }
    return PROMPTS[idx % PROMPTS.length];
    // recompute when entries length changes (new day)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, entries.length]);

  function submit() {
    const trimmed = text.trim();
    if (!trimmed) return;
    const entry: Entry = {
      id: crypto.randomUUID(),
      prompt: todaysPrompt,
      text: trimmed,
      createdAt: Date.now(),
    };
    const next = [...entries, entry];
    setEntries(next);
    try {
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(next));
      const raw = localStorage.getItem(PROMPT_INDEX_KEY);
      const idx = raw ? parseInt(raw, 10) || 0 : 0;
      localStorage.setItem(PROMPT_INDEX_KEY, String((idx + 1) % PROMPTS.length));
    } catch {
      /* ignore */
    }
    setText("");
    setView("confirmation");
    window.setTimeout(() => {
      setNow(Date.now());
      setView("locked");
    }, 1500);
  }

  function reset() {
    try {
      localStorage.removeItem(ENTRIES_KEY);
      const raw = localStorage.getItem(PROMPT_INDEX_KEY);
      const idx = raw ? parseInt(raw, 10) || 0 : 0;
      localStorage.setItem(PROMPT_INDEX_KEY, String((idx + 1) % PROMPTS.length));
    } catch {
      /* ignore */
    }
    setEntries([]);
    setText("");
    setArchiveUnlocked(false);
    setView("prompt");
    setNow(Date.now());
  }

  function startHold() {
    setHoldProgress(0);
    const start = Date.now();
    const dur = 1500;
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / dur);
      setHoldProgress(p);
      if (p >= 1) {
        setArchiveUnlocked(true);
        setView("archive");
        setHoldProgress(0);
        return;
      }
      holdTimer.current = window.requestAnimationFrame(tick);
    };
    holdTimer.current = window.requestAnimationFrame(tick);
  }

  function endHold() {
    if (holdTimer.current) cancelAnimationFrame(holdTimer.current);
    holdTimer.current = null;
    setHoldProgress(0);
  }

  return (
    <div className="min-h-screen w-full bg-background text-foreground antialiased transition-colors duration-300">
      <div className="mx-auto flex min-h-screen max-w-xl flex-col px-6 py-10">
        <header className="mb-16 flex items-center justify-between">
          <h1 className="text-sm tracking-[0.25em] uppercase text-muted-foreground">
            Quiet Hours
          </h1>
          <div className="flex items-center gap-4">
            <button
              onClick={cycleTheme}
              aria-label={`Theme: ${theme}. Click to cycle.`}
              className="text-xs text-muted-foreground transition hover:text-foreground"
            >
              {theme === "system" ? "◐" : theme === "dark" ? "●" : "○"}
            </button>
            {view !== "archive" && (
              <button
                onMouseDown={startHold}
                onMouseUp={endHold}
                onMouseLeave={endHold}
                onTouchStart={startHold}
                onTouchEnd={endHold}
                aria-label="Press and hold to open archive"
                className="relative h-2 w-2 rounded-full bg-muted-foreground/40 transition hover:bg-muted-foreground"
              >
                {holdProgress > 0 && (
                  <span
                    className="absolute -inset-3 rounded-full border border-muted-foreground/60"
                    style={{ opacity: holdProgress }}
                  />
                )}
              </button>
            )}
            {view === "archive" && (
              <button
                onClick={() => setView(remaining > 0 ? "locked" : "prompt")}
                className="text-xs tracking-widest uppercase text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            )}
          </div>
        </header>

        <main className="flex flex-1 flex-col">
          {!hydrated ? null : view === "prompt" ? (
            <PromptView
              prompt={todaysPrompt}
              text={text}
              setText={setText}
              onSubmit={submit}
            />
          ) : view === "confirmation" ? (
            <Confirmation />
          ) : view === "locked" ? (
            <Locked remainingMs={remaining} />
          ) : (
            <Archive entries={entries} unlocked={archiveUnlocked} />
          )}
        </main>

        <footer className="mt-10 flex items-center justify-center gap-4 text-center">
          <span className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground/60">
            one prompt a day
          </span>
          <button
            onClick={reset}
            className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground/40 transition hover:text-muted-foreground"
          >
            reset
          </button>
        </footer>
      </div>
    </div>
  );
}

function PromptView({
  prompt,
  text,
  setText,
  onSubmit,
}: {
  prompt: string;
  text: string;
  setText: (v: string) => void;
  onSubmit: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <p className="mb-10 text-2xl leading-relaxed font-serif text-foreground">
        {prompt}
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="a few words is enough."
        rows={5}
        maxLength={500}
        autoFocus
        className="w-full resize-none border-0 border-b border-border bg-transparent pb-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:border-muted-foreground focus:outline-none"
      />
      <div className="mt-8 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{text.length}/500</span>
        <button
          onClick={onSubmit}
          disabled={!text.trim()}
          className="text-sm tracking-[0.2em] uppercase text-foreground transition disabled:text-muted-foreground/40"
        >
          done
        </button>
      </div>
    </div>
  );
}

function Confirmation() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <p className="animate-[fadeIn_400ms_ease-out] font-serif text-xl text-muted-foreground">
        noted. see you tomorrow.
      </p>
      <style>{`@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }`}</style>
    </div>
  );
}

function Locked({ remainingMs }: { remainingMs: number }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <div className="mb-8 h-px w-16 bg-border" />
      <p className="mb-6 font-serif text-2xl leading-relaxed text-foreground">
        that's enough for today.
      </p>
      <p className="text-sm text-muted-foreground">
        come back in {formatCountdown(remainingMs)}.
      </p>
    </div>
  );
}

function Archive({ entries, unlocked }: { entries: Entry[]; unlocked: boolean }) {
  if (!unlocked) return null;
  const reversed = [...entries].reverse();
  return (
    <div className="flex flex-1 flex-col">
      <p className="mb-8 text-xs tracking-[0.3em] uppercase text-muted-foreground">
        Archive
      </p>
      {reversed.length === 0 ? (
        <p className="font-serif text-muted-foreground/60">nothing here yet.</p>
      ) : (
        <ul className="space-y-8">
          {reversed.map((e) => (
            <li key={e.id} className="border-b border-border pb-6">
              <p className="mb-2 text-[10px] tracking-[0.2em] uppercase text-muted-foreground/60">
                {formatDate(e.createdAt)}
              </p>
              <p className="mb-2 font-serif text-sm text-muted-foreground italic">
                {e.prompt}
              </p>
              <p className="text-base leading-relaxed whitespace-pre-wrap text-foreground">
                {e.text}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
