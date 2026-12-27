import { useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { Card, type NavItem, PageHeader, Shell } from "@freeappstore/sdk/ui";
import Buttons from "./components/Buttons";
import { useLocalStorage } from "./components/useLocalStorage";
import DiceWidget from "./components/DiceWidget";
import TimerWidget, { type SavedClock } from "./components/TimerWidget";
import TasbeehCounterWidget from "./components/TasbeehCounterWidget";
import ScoreSessions, { type ScoreSession } from "./components/ScoreSessions";
import CurrentScoreSession from "./components/CurrentScoreSession";
import IntegratedSession from "./components/IntegratedSession";
import GuideComponent from "./components/GuideComponent";
import { useIsMobile } from "./components/useIsMobile";

// "counters" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "counters" });

// The app's screens. Shell renders them as the navbar: a <nav> in its topbar
// with the current screen highlighted, collapsing to a menu on phones.
// Add one entry per primary screen; `title` becomes the browser tab title.
const NAV: NavItem[] = [
  { label: "Home", href: "/", title: "counters" },
  {
    label: "Tally Counter",
    href: "/score-counter",
    title: "Tally Counter — counters",
  },
  { label: "Dice", href: "/dice", title: "Dice - counters" },
  { label: "Game Clock", href: "/game-clock", title: "Game Clock - counters" },
  {
    label: "Tasbeeh Counter",
    href: "/tasbeeh-counter",
    title: "Tasbeeh Counter - counters",
  },
  {
    label: "Integrated Game Dashboard",
    href: "/integrated-game-dashboard",
    title: "Integrated Game Dashboard - counters",
  },
];

const AppFeatures = [
  {
    label: "Tally Counter",
    description: "Keep track of scores for multiple players.",
    link: "/score-counter",
    page: <TallyCounter />,
  },
  {
    label: "Dice",
    description: "Roll up to four dice and see their total.",
    link: "/dice",
    page: <Dice />,
  },
  {
    label: "Game Clock",
    description:
      "Use a stopwatch or countdown with a reminder when time runs out.",
    link: "/game-clock",
    page: <GameClock />,
  },
  {
    label: "Tasbeeh Counter",
    description: "Count your tasbeeh with ease.",
    link: "/tasbeeh-counter",
    page: <TasbeehCounter />,
  },
  {
    label: "Integrated Game Dashboard",
    description:
      "Keep a game clock, dice, and score tally together in one locally saved session.",
    link: "/integrated-game-dashboard",
    page: <IntegratedGameDashboard />,
    show: false,
  },
];

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  // Keep the screen in step with the browser's back and forward buttons.
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  // Nav clicks switch screens without a page load. Shell scrolls to the top
  // and moves focus to the new screen's PageHeader.
  const navigate = (href: string) => {
    window.history.pushState(null, "", href);
    setPath(window.location.pathname);
  };

  return (
    <Shell app={fas} appName={"counters"} nav={NAV} onNavigate={navigate}>
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-8">
        {path === "/" ? <Home /> : ""}
        {/* {path === "/about" ? <About /> : ""} */}
        {AppFeatures.map((feature) =>
          path === feature.link ? feature.page : "",
        )}
      </div>
    </Shell>
  );
}

function Home() {
  return (
    <>
      <div className="flex flex-col justify-center items-center w-full h-[50vh] text-center gap-4">
        <p className="text-4xl font-bold">
          Welcome to <span className="text-blue-500">Counters</span>!
        </p>
        <p className="text-xl font-semibold md:w-1/2">
          An one-stop web app for all counting needs. Keep track of scores,
          tally numbers, and even roll a dice!
        </p>
        <Buttons
          label="Start an Integrated Game Session"
          onClick={() => window.location.assign("/integrated-game-dashboard")}
          variable="primary"
          customClassName="mt-10"
        />
        <p className="text-sm text-slate-300">
          Includes a score board, game clock and dice in a single dashboard
        </p>
      </div>
      <hr className="py-4 text-slate-100/30"></hr>
      <p className="text-xl py-2">Quick Menu</p>
      <div className="grid grid-cols-2 gap-4">
        {AppFeatures.map(
          (feature) =>
            feature.show ?? (
              <>
                <Card
                  className="hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer select-none"
                  onClick={() => window.location.assign(feature.link)}
                >
                  <p className="text-xl font-bold">{feature.label}</p>
                  <p className="text-slate-500 dark:text-slate-300">
                    {feature.description}
                  </p>
                </Card>
              </>
            ),
        )}
      </div>
      <p className="py-4 text-center text-slate-500 dark:text-slate-300">
        All inputs are stored locally.
      </p>
    </>
  );
}

function TallyCounter() {
  const [sessions, setSessions] = useLocalStorage<ScoreSession[]>(
    "counters-score-sessions",
    [],
  );
  const [history, setHistory] = useLocalStorage<ScoreSession[]>(
    "counters-score-history",
    [],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [legacyMigrated, setLegacyMigrated] = useLocalStorage(
    "counters-score-sessions-migrated",
    false,
  );

  useEffect(() => {
    if (legacyMigrated) return;
    const existing = window.localStorage.getItem("counters-score-sessions");
    if (existing === null) {
      try {
        const players = JSON.parse(
          window.localStorage.getItem("counters-score-players") || "[]",
        ) as ScoreSession["players"];
        const title = JSON.parse(
          window.localStorage.getItem("counters-score-game-name") || '""',
        ) as string;
        if (players.length > 0 || title) {
          const now = Date.now();
          setSessions([
            {
              id: `legacy-${now}`,
              title,
              players,
              createdAt: now,
              updatedAt: now,
            },
          ]);
        }
      } catch (error) {
        console.warn("Could not migrate the previous score game:", error);
      }
    }
    setLegacyMigrated(true);
  }, [legacyMigrated, setLegacyMigrated, setSessions]);

  const selectedSession =
    sessions.find((session) => session.id === selectedId) ?? null;

  const updateSelected = (update: (session: ScoreSession) => ScoreSession) => {
    if (!selectedSession) return;
    setSessions((current) =>
      current.map((session) =>
        session.id === selectedSession.id
          ? { ...update(session), updatedAt: Date.now() }
          : session,
      ),
    );
  };

  const createSession = () => {
    const now = Date.now();
    const session: ScoreSession = {
      id: `${now}-${Math.random().toString(36).slice(2)}`,
      title: `Game ${sessions.length + 1}`,
      players: [{ id: now, name: "Player 1", score: 0 }],
      createdAt: now,
      updatedAt: now,
    };
    setSessions((current) => [...current, session]);
    setSelectedId(session.id);
  };

  const removeSession = (session: ScoreSession) => {
    if (
      !window.confirm(
        `Remove ${session.title || "this game"}? Its history will be kept.`,
      )
    )
      return;
    setHistory((current) => [
      session,
      ...current.filter((item) => item.id !== session.id),
    ]);
    setSessions((current) => current.filter((item) => item.id !== session.id));
    if (selectedId === session.id) setSelectedId(null);
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Tally Counter"
          description="Keep track of scores for multiple players or items"
        />
        <GuideComponent title="Tally">
          {`1. Define a Title of the Tally Session.\n
              2. Add players / items, there is no limit in a single session.\n
              3. Change the player / item name if applicablen\n
              4. Press + or - to add or subtract value, a pop up will appear to allow selecting a score or enter your own score.\n
              5. To remove a player / item, press the **Trash** button.\n
              6. To return to other sessions, press **All Tallies**`}
        </GuideComponent>
      </div>
      {selectedSession ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center w-full gap-4">
            <Buttons
              variable="secondary"
              onClick={() => setSelectedId(null)}
              label="← All Tallies"
            />
          </div>

          <CurrentScoreSession
            selectedSession={selectedSession}
            onUpdate={updateSelected}
          />
        </div>
      ) : (
        <ScoreSessions
          sessions={sessions}
          history={history}
          onCreate={createSession}
          onSelect={(session) => setSelectedId(session.id)}
          onDelete={removeSession}
        />
      )}
    </>
  );
}

function Dice() {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Dice"
          description="Press the dice to roll it. You can add up to 4 dice and remove them as needed."
        />
        <GuideComponent title="Dice">{`1. Tap the dice or press Roll to roll all dice.\n2. Use Add a Die or Remove a Die to choose how many dice to roll.\n3. You can use up to four dice. The total is shown beside the dice.`}</GuideComponent>
      </div>
      <DiceWidget />
    </>
  );
}

function formatClockTime(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

function GameClock() {
  const [savedClocks, setSavedClocks] = useLocalStorage<SavedClock[]>(
    "counters-game-clocks-v2",
    [
      {
        id: 1,
        name: "Game Clock 1",
        mode: "stopwatch",
        time: 0,
        durationInput: "5:00",
        reminder: "",
      },
    ],
  );
  const [showHistory, setShowHistory] = useState(false);
  const activeClocks = savedClocks.filter((clock) => !clock.removedAt);
  const removedClocks = savedClocks.filter((clock) => clock.removedAt);

  const addClock = () => {
    if (activeClocks.length >= 6) return;
    const id = Date.now() + Math.random();
    setSavedClocks((current) => [
      ...current,
      {
        id,
        name: `Game Clock ${activeClocks.length + 1}`,
        mode: "stopwatch",
        time: 0,
        durationInput: "5:00",
        reminder: "",
      },
    ]);
  };

  const removeClock = (clockId: number) => {
    if (activeClocks.length <= 1) return;
    setSavedClocks((current) =>
      current.map((clock) =>
        clock.id === clockId ? { ...clock, removedAt: Date.now() } : clock,
      ),
    );
  };

  const updateClock = (updatedClock: SavedClock) => {
    setSavedClocks((current) =>
      current.map((clock) =>
        clock.id === updatedClock.id ? updatedClock : clock,
      ),
    );
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Game Clock"
          description="Run up to six independent stopwatches or countdowns with reminders."
        />
        <GuideComponent title="Game Clock">{`1. Add clocks as needed, up to six.\n2. Choose Stopwatch to count up or Countdown to set a duration.\n3. Set the clock name and countdown duration before starting.\n4. Press Start, then Stop or Resume as needed. Use Reset to clear a stopped clock.\n5. Removed clocks remain available in Clock History.`}</GuideComponent>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Buttons
          onClick={addClock}
          label="Add Clock"
          variable="primary"
          disabled={activeClocks.length >= 6}
        />
        <span className="text-slate-800 dark:text-slate-300">
          {activeClocks.length} of 6 clocks
        </span>
        <Buttons
          onClick={() => setShowHistory((shown) => !shown)}
          label={`Clock History (${removedClocks.length})`}
          variable="secondary"
          customClassName="md:ml-auto"
        />
      </div>
      {showHistory && (
        <section
          className="mb-4 rounded-xl bg-slate-800 p-4"
          aria-label="Removed clock history"
        >
          <h2 className="mb-3 text-lg font-semibold">Removed Clocks</h2>
          {removedClocks.length ? (
            <ul className="flex flex-col gap-2">
              {[...removedClocks]
                .sort((a, b) => (b.removedAt ?? 0) - (a.removedAt ?? 0))
                .map((clock) => (
                  <li
                    key={clock.id}
                    className="flex flex-wrap justify-between gap-2 rounded bg-slate-700/60 p-3"
                  >
                    <span className="font-medium">
                      {clock.name || "Game Clock"}
                    </span>
                    <span className="text-slate-300">
                      {clock.mode === "countdown" ? "Countdown" : "Stopwatch"} ·{" "}
                      {formatClockTime(clock.time)}
                    </span>
                    <span className="text-sm text-slate-400">
                      Removed {new Date(clock.removedAt!).toLocaleString()}
                    </span>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-slate-300">No clocks have been removed.</p>
          )}
        </section>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {activeClocks.map((clock, index) => (
          <TimerWidget
            key={clock.id}
            initialName={`Game Clock ${index + 1}`}
            savedClock={clock}
            onClockChange={updateClock}
            removeClock={() => removeClock(clock.id)}
            disabled={activeClocks.length <= 1}
          />
        ))}
      </div>
      {activeClocks.length >= 6 && (
        <p className="mt-3 text-sm text-slate-300">Maximum of 6 clocks.</p>
      )}
    </>
  );
}

function TasbeehCounter() {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Tasbeeh Counter"
          description="Track your repeats on short phrases of remembrance"
        />
        <GuideComponent title="Tasbeeh Counter">{`1. Choose a preset target or enter a custom target.\n2. Tap the large counter to add one.\n3. Use -1 to undo a count.\n4. When the target is reached, the count resets and the cycle total increases.\n5. Press Reset All to clear the count, target, and cycles.`}</GuideComponent>
      </div>
      <TasbeehCounterWidget />
    </>
  );
}

function IntegratedGameDashboard() {
  const isTooSmall = useIsMobile(768);
  return (
    <>
      <div className="flex items-center justify-between">
        <PageHeader
          title="Integrated Game Dashboard"
          description="Keep a game clock, dice, and score tally together in one locally saved session."
        />
        <GuideComponent title="Integrated Game Dashboard">{`1. Start an integrated session or open a saved session.\n2. Use the compact clock and dice controls, or open Settings for their full controls.\n3. Choose a game timing preset in the clock settings when useful.\n4. Add players or items to the tally and update scores with + or -.\n5. Use Random Names to assign names to the current players.\n6. Sessions save automatically on this device.`}</GuideComponent>
      </div>
      {isTooSmall && <Card className="bg-warning/50">It is recommended to use this feature on a tablet or desktop device.</Card>}
      
      <IntegratedSession />
    </>
  );
}
