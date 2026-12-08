import { useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { Card, type NavItem, PageHeader, Shell } from "@freeappstore/sdk/ui";
import ScoreCard from "./components/ScoreCard";
import Buttons from "./components/Buttons";
import { useLocalStorage } from "./components/useLocalStorage";
import DiceWidget from "./components/DiceWidget";
import TimerWidget from "./components/TimerWidget";
import TasbeehCounterWidget from "./components/TasbeehCounterWidget";
import Inputs from "./components/Inputs";
import ScoreSessions, { type ScorePlayer, type ScoreSession } from "./components/ScoreSessions";

// "counters" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "counters" });

// The app's screens. Shell renders them as the navbar: a <nav> in its topbar
// with the current screen highlighted, collapsing to a menu on phones.
// Add one entry per primary screen; `title` becomes the browser tab title.
const NAV: NavItem[] = [
  { label: "Home", href: "/", title: "counters" },
  {
    label: "Score Counter",
    href: "/score-counter",
    title: "Score Counter — counters",
  },
  { label: "Dice", href: "/dice", title: "Dice - counters" },
  { label: "Game Clock", href: "/game-clock", title: "Game Clock - counters" },
  {
    label: "Tasbeeh Counter",
    href: "/tasbeeh-counter",
    title: "Tasbeeh Counter - counters",
  },
];

const AppFeatures = [
  {
    label: "Score Counter",
    description: "Keep track of scores for multiple players.",
    link: "/score-counter",
    page: <ScoreCounter />,
  },
  {
    label: "Dice",
    description: "Roll up to four dice and see their total.",
    link: "/dice",
    page: <Dice />,
  },
  {
    label: "Game Clock",
    description: "Start, stop, and reset a game clock.",
    link: "/game-clock",
    page: <GameClock />,
  },
  {
    label: "Tasbeeh Counter",
    description: "Count your tasbeeh with ease.",
    link: "/tasbeeh-counter",
    page: <TasbeehCounter />,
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
    <Shell
      app={fas}
      appName={"Tally, tasbeeh & score counters"}
      nav={NAV}
      onNavigate={navigate}
    >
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
      <PageHeader
        title={"Welcome to Tally, tasbeeh & score counters"}
        description="A place for all your counting needs. Keep track of scores, tally numbers, and even roll a dice!"
      />
      <p className="text-3xl py-2">Quick Menu</p>
      <div className="grid grid-cols-2 gap-4">
        {AppFeatures.map((feature) => (
          <Card
            className="bg-slate-800 hover:bg-slate-800/50 cursor-pointer select-none"
            onClick={() => window.location.assign(feature.link)}
          >
            <p className="text-xl font-bold">{feature.label}</p>
            <p className="text-slate-300">{feature.description}</p>
          </Card>
        ))}
      </div>
    </>
  );
}

function ScoreCounter() {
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
        const players = JSON.parse(window.localStorage.getItem("counters-score-players") || "[]") as ScorePlayer[];
        const title = JSON.parse(window.localStorage.getItem("counters-score-game-name") || '""') as string;
        const typeName = JSON.parse(window.localStorage.getItem("counters-score-type-name") || '""') as string;
        if (players.length > 0 || title || typeName) {
          const now = Date.now();
          setSessions([{ id: `legacy-${now}`, title, typeName, players, createdAt: now, updatedAt: now }]);
        }
      } catch (error) {
        console.warn("Could not migrate the previous score game:", error);
      }
    }
    setLegacyMigrated(true);
  }, [legacyMigrated, setLegacyMigrated, setSessions]);

  const selectedSession = sessions.find((session) => session.id === selectedId) ?? null;

  const updateSelected = (update: (session: ScoreSession) => ScoreSession) => {
    if (!selectedSession) return;
    setSessions((current) => current.map((session) =>
      session.id === selectedSession.id
        ? { ...update(session), updatedAt: Date.now() }
        : session,
    ));
  };

  const createSession = () => {
    const now = Date.now();
    const session: ScoreSession = {
      id: `${now}-${Math.random().toString(36).slice(2)}`,
      title: `Game ${sessions.length + 1}`,
      typeName: "",
      players: [],
      createdAt: now,
      updatedAt: now,
    };
    setSessions((current) => [...current, session]);
    setSelectedId(session.id);
  };

  const removeSession = (session: ScoreSession) => {
    if (!window.confirm(`Remove ${session.title || "this game"}? Its history will be kept.`)) return;
    setHistory((current) => [session, ...current.filter((item) => item.id !== session.id)]);
    setSessions((current) => current.filter((item) => item.id !== session.id));
    if (selectedId === session.id) setSelectedId(null);
  };

  const addPlayers = () => {
    updateSelected((session) => ({
      ...session,
      players: [...session.players, {
        id: Date.now() + Math.random(),
        name: `Player ${session.players.length + 1}`,
        score: 0,
      }],
    }));
  };

  const deletePlayer = (playerToDelete: ScorePlayer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${playerToDelete.name}?`,
    );
    if (!confirmed) return;
    updateSelected((session) => ({
      ...session,
      players: session.players.filter((player) => player.id !== playerToDelete.id),
    }));
  };

  const updatePlayer = (updatedPlayer: ScorePlayer) => {
    updateSelected((session) => ({
      ...session,
      players: session.players.map((player) => player.id === updatedPlayer.id ? updatedPlayer : player),
    }));
  };

  return (
    <>
      <PageHeader
        title="Score Counter"
        description="Keep track of scores for multiple players or items"
      />
      {selectedSession ? (
        <div className="flex flex-col gap-4">
          <button
            type="button"
            className="w-fit text-slate-300 hover:text-white"
            onClick={() => setSelectedId(null)}
          >
            ← All games
          </button>
          <div className="flex flex-col gap-4">
            <Inputs label="Title" value={selectedSession.title} onChange={(event) => updateSelected((session) => ({ ...session, title: event.target.value }))} />
            <Inputs label="Type of Counter" value={selectedSession.typeName} onChange={(event) => updateSelected((session) => ({ ...session, typeName: event.target.value }))} />
            <Buttons onClick={addPlayers} label="Add Player" bgColor="bg-blue-500" />
          </div>
          <p className="py-2 font-bold uppercase">Current Players:</p>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {selectedSession.players.length > 0 ? selectedSession.players.map((player) => (
              <ScoreCard
                key={player.id}
                name={player.name}
                currentScore={player.score}
                deletePlayer={() => deletePlayer(player)}
                onChange={(name, score) => updatePlayer({ ...player, name, score })}
              />
            )) : <p className="italic text-slate-100">No players / items added yet.</p>}
          </div>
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
      <PageHeader
        title="Dice"
        description="Press the dice to roll it. You can add up to 4 dice and remove them as needed."
      />
      <DiceWidget />
    </>
  );
}

function GameClock() {
  const [clocks, setClocks] = useLocalStorage<number[]>(
    "counters-game-clocks",
    [1],
  );

  const addClock = () => {
    setClocks((currentClocks) =>
      currentClocks.length >= 6
        ? currentClocks
        : [...currentClocks, Date.now() + Math.random()],
    );
  };

  const removeClock = (clockId: number) => {
    setClocks((currentClocks) =>
      currentClocks.length <= 1
        ? currentClocks
        : currentClocks.filter((id) => id !== clockId),
    );
  };

  return (
    <>
      <PageHeader
        title="Game Clock"
        description="Run up to six independent game clocks."
      />
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Buttons onClick={addClock} label="Add Clock" bgColor="bg-blue-500" />
        <span className="text-slate-300">{clocks.length} of 6 clocks</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {clocks.map((clockId, index) => (
          <TimerWidget
            key={clockId}
            initialName={`Game Clock ${index + 1}`}
            removeClock={() => removeClock(clockId)}
            disabled={clocks.length <= 1}
          />
        ))}
      </div>
      {clocks.length >= 6 && (
        <p className="mt-3 text-sm text-slate-300">Maximum of 6 clocks.</p>
      )}
    </>
  );
}

function TasbeehCounter() {
  return (
    <>
      <PageHeader title="Tasbeeh Counter" description="About this app" />
      <TasbeehCounterWidget />
    </>
  );
}
