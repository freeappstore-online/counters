import { useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { Card, type NavItem, PageHeader, Shell } from "@freeappstore/sdk/ui";
import ScoreCard from "./components/ScoreCard";
import Buttons from "./components/Buttons";
import { useLocalStorage } from "./components/useLocalStorage";
import DiceWidget from "./components/DiceWidget";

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
        {path === "/about" ? <About /> : ""}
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

function About() {
  return (
    <>
      <PageHeader title="About" />
      <p style={{ color: "var(--muted)" }}>
        counters is a free app on{" "}
        <a href="https://freeappstore.online">FreeAppStore</a>.
      </p>
    </>
  );
}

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
  const [time, setTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRunning) {
      timer = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 1000);
    } else if (!isRunning && time !== 0) {
      clearInterval(timer);
    }
    return () => clearInterval(timer);
  }, [isRunning, time]);

  const toggleClock = () => {
    setIsRunning(!isRunning);
  };

  const resetClock = () => {
    setIsRunning(false);
    setTime(0);
  };

  return (
    <>
      <PageHeader title="Game Clock" />
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-4xl font-bold mb-4">Game Clock</div>
        <p className="text-lg text-gray-600 mb-8">
          Start, stop, and reset the game clock!
        </p>
        <div className="flex items-center justify-center m-4 w-40 h-20 text-4xl text-center font-semibold border border-2 rounded-lg">
          <p>{new Date(time * 1000).toISOString().substr(11, 8)}</p>
        </div>
        <div className="flex gap-4">
          <button
            className={`px-4 py-2 ${
              isRunning ? "bg-red-500" : "bg-green-500"
            } text-white rounded hover:opacity-80 cursor-pointer`}
            onClick={toggleClock}
          >
            {isRunning ? "Stop" : "Start"}
          </button>
          <button
            className="px-4 py-2 bg-gray-500 text-white rounded hover:opacity-80 cursor-pointer"
            onClick={resetClock}
          >
            Reset
          </button>
        </div>
      </div>
    </>
  );
}
