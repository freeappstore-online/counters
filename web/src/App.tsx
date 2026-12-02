import { useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { type NavItem, PageHeader, Shell } from "@freeappstore/sdk/ui";
import ScoreCard from "./components/ScoreCard";
import Buttons from "./components/Buttons";

// "counters" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "counters" });

// The app's screens. Shell renders them as the navbar: a <nav> in its topbar
// with the current screen highlighted, collapsing to a menu on phones.
// Add one entry per primary screen; `title` becomes the browser tab title.
const NAV: NavItem[] = [
  { label: "Home", href: "/", title: "counters" },
  { label: "About", href: "/about", title: "About — counters" },
  {
    label: "Score Counter",
    href: "/score-counter",
    title: "Score Counter — counters",
  },
  { label: "Dice", href: "/dice", title: "Dice - counters" },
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
    <Shell app={fas} appName={"Tally, tasbeeh & score counters"} nav={NAV} onNavigate={navigate}>
      <div className="mx-auto w-full max-w-3xl p-4 sm:p-8">
        {path === "/" ? <Home /> : ""}
        {path === "/about" ? <About /> : ""}
        {path === "/score-counter" ? <ScoreCounter /> : ""}
        {path === "/dice" ? <Dice /> : ""}
      </div>
    </Shell>
  );
}

function Home() {
  return (
    <PageHeader
      title={"Welcome to Tally, tasbeeh & score counters"}
      description="Edit web/src/App.tsx to get started."
    />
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
  const [players, setPlayers] = useState<string[]>([]);

  const addPlayers = () => {
    setPlayers((currentPlayers) => [
      ...currentPlayers,
      `Player ${currentPlayers.length + 1}`,
    ]);
  };

  const deletePlayer = (playerToDelete: string) => {
    setPlayers((currentPlayers) =>
      currentPlayers.filter((player) => player !== playerToDelete),
    );
  };

  return (
    <>
      <PageHeader title="Score Counter" />
      <Buttons onClick={addPlayers} label="Add Player" bgColor="bg-blue-500" />
      <p className="font-bold uppercase py-2">Current Players:</p>
      <div className="grid grid-cols-1 my-2">
        {players.length > 0 ? players.map((player) => (
          <ScoreCard
            key={player}
            name={player}
            currentScore={0}
            deletePlayer={deletePlayer}
          />
        )) : <p className="text-slate-100 italic">No players added yet.</p>}
      </div>
    </>
  );
}

function Dice() {
  const [diceNum, setDiceNum] = useState<number | null>(null);

  const rollDice = () => {
    const randomNum = Math.floor(Math.random() * 6) + 1;
    setDiceNum(randomNum);
  };

  useEffect(() => {
    rollDice();
  }, []);
  return (
    <>
      <PageHeader title="Dice" />
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-4xl font-bold mb-4">Dice Roller</div>
        <p className="text-lg text-gray-600 mb-8">
          Roll a dice and see the result!
        </p>
        <button
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer"
          onClick={rollDice}
        >
          Roll Dice
        </button>
        <div className="flex items-center justify-center m-4 w-20 h-20 text-4xl text-center font-semibold border border-2 rounded-lg"><p>{diceNum}</p></div>
        <div className="text-lg text-gray-600">
          {diceNum !== null && (
            <p>
              You rolled a Dice!
            </p>
          )}
        </div>
      </div>
    </>
  );
}
