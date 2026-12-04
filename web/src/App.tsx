import { useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { Card, type NavItem, PageHeader, Shell } from "@freeappstore/sdk/ui";
import ScoreCard from "./components/ScoreCard";
import Buttons from "./components/Buttons";
import { useLocalStorage } from "./components/useLocalStorage";
import DiceWidget from "./components/DiceWidget";
import TimerWidget from "./components/TimerWidget";
import { Trash } from "lucide-react";

// "counters" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "counters" });

// The app's screens. Shell renders them as the navbar: a <nav> in its topbar
// with the current screen highlighted, collapsing to a menu on phones.
// Add one entry per primary screen; `title` becomes the browser tab title.
const NAV: NavItem[] = [
  { label: "Home", href: "/", title: "counters" },
  // { label: "About", href: "/about", title: "About — counters" },
  {
    label: "Score Counter",
    href: "/score-counter",
    title: "Score Counter — counters",
  },
  { label: "Dice", href: "/dice", title: "Dice - counters" },
  { label: "Game Clock", href: "/game-clock", title: "Game Clock - counters" },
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

// function About() {
//   return (
//     <>
//       <PageHeader title="About" />
//       <p style={{ color: "var(--muted)" }}>
//         counters is a free app on{" "}
//         <a href="https://freeappstore.online">FreeAppStore</a>.
//       </p>
//     </>
//   );
// }

function ScoreCounter() {
  type Player = { id: number; name: string; score: number };
  const [players, setPlayers] = useLocalStorage<Player[]>(
    "counters-score-players",
    [],
  );
  const [gameName, setGameName] = useLocalStorage(
    "counters-score-game-name",
    "",
  );

  const addPlayers = () => {
    setPlayers((currentPlayers) => [
      ...currentPlayers,
      {
        id: Date.now() + Math.random(),
        name: `Player ${currentPlayers.length + 1}`,
        score: 0,
      },
    ]);
  };

  const deletePlayer = (playerToDelete: Player) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${playerToDelete.name}?`,
    );
    if (!confirmed) return;
    setPlayers((currentPlayers) =>
      currentPlayers.filter((player) => player.id !== playerToDelete.id),
    );
  };

  const updatePlayer = (updatedPlayer: Player) => {
    setPlayers((currentPlayers) =>
      currentPlayers.map((player) =>
        player.id === updatedPlayer.id ? updatedPlayer : player,
      ),
    );
  };

  return (
    <>
      <PageHeader title="Score Counter" />
      <div className="flex gap-4">
        <p>Name of the Game</p>
        <input
          className="text-lg font-bold items-center text-slate-200 w-100"
          placeholder="Enter the name of the game"
          value={gameName}
          onChange={(event) => setGameName(event.target.value)}
        />
      </div>
      <Buttons onClick={addPlayers} label="Add Player" bgColor="bg-blue-500" />
      <p className="font-bold uppercase py-2">Current Players:</p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {players.length > 0 ? (
          players.map((player) => (
            <ScoreCard
              key={player.id}
              name={player.name}
              currentScore={player.score}
              deletePlayer={() => deletePlayer(player)}
              onChange={(name, score) =>
                updatePlayer({ ...player, name, score })
              }
            />
          ))
        ) : (
          <p className="text-slate-100 italic">No players added yet.</p>
        )}
      </div>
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
        <Buttons
          onClick={addClock}
          label="Add Clock"
          bgColor="bg-blue-500"
        />
        <span className="text-slate-300">{clocks.length} of 6 clocks</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {clocks.map((clockId, index) => (
          <div className="rounded-xl border border-slate-700 p-4" key={clockId}>
            <div className="flex justify-end">
              <Buttons
                onClick={() => removeClock(clockId)}
                label={<Trash size={20} />}
                bgColor="bg-red-600"
                disabled={clocks.length <= 1}
              />
            </div>
            <TimerWidget key={clockId} initialName={`Game Clock ${index + 1}`} />
          </div>
        ))}
      </div>
      {clocks.length >= 6 && (
        <p className="mt-3 text-sm text-slate-300">Maximum of 6 clocks.</p>
      )}
    </>
  );
}
