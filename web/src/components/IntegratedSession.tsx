import { useState } from "react";
import { PageHeader } from "@freeappstore/sdk/ui";
import Buttons from "./Buttons";
import CurrentScoreSession from "./CurrentScoreSession";
import TimerWidget, { type SavedClock } from "./TimerWidget";
import DiceWidget from "./DiceWidget";
import { type ScoreSession } from "./ScoreSessions";
import { useLocalStorage } from "./useLocalStorage";

type IntegratedRecord = ScoreSession & { clock: SavedClock; dice: number[] };

const newSession = (number: number): IntegratedRecord => {
  const now = Date.now();
  return {
    id: `${now}-${Math.random().toString(36).slice(2)}`,
    title: `Integrated Session ${number}`,
    players: [],
    createdAt: now,
    updatedAt: now,
    clock: { id: now, name: "Game Clock", mode: "stopwatch", time: 0, durationInput: "5:00", reminder: "" },
    dice: [1],
  };
};

export default function IntegratedSession() {
  const [sessions, setSessions] = useLocalStorage<IntegratedRecord[]>("counters-integrated-sessions", []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = sessions.find((session) => session.id === selectedId) ?? null;

  const updateSelected = (update: (session: IntegratedRecord) => IntegratedRecord) => {
    if (!selected) return;
    setSessions((current) => current.map((session) => session.id === selected.id
      ? { ...update(session), updatedAt: Date.now() }
      : session));
  };

  const createSession = () => {
    const session = newSession(sessions.length + 1);
    setSessions((current) => [...current, session]);
    setSelectedId(session.id);
  };

  const deleteSession = (session: IntegratedRecord) => {
    if (!window.confirm(`Delete ${session.title || "this integrated session"}? This cannot be undone.`)) return;
    setSessions((current) => current.filter((item) => item.id !== session.id));
    if (selectedId === session.id) setSelectedId(null);
  };

  return (
    <section className="mt-8 flex flex-col gap-4">
      {selected ? (
        <>
          <div className="flex flex-wrap gap-3">
            <Buttons variable="secondary" onClick={() => setSelectedId(null)} label="← All Sessions" />
            <Buttons variable="error" onClick={() => deleteSession(selected)} label="Delete Session" />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <TimerWidget key={selected.id} savedClock={selected.clock} onClockChange={(clock) => updateSelected((session) => ({ ...session, clock }))} />
            <DiceWidget key={`${selected.id}-dice`} dice={selected.dice} onDiceChange={(dice) => updateSelected((session) => ({ ...session, dice }))} />
            <div className="lg:col-span-2">
              <CurrentScoreSession
                selectedSession={selected}
                onUpdate={(update) => updateSelected((session) => ({
                  ...update(session),
                  clock: session.clock,
                  dice: session.dice,
                }))}
              />
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Saved Sessions</h2>
            <Buttons onClick={createSession} label="Start Integrated Session" variable="primary" />
          </div>
          {sessions.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {sessions.map((session) => <div key={session.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-600 p-4">
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setSelectedId(session.id)}>
                <span className="block truncate text-lg font-semibold">{session.title || "Untitled Session"}</span>
                <span className="text-sm text-slate-500 dark:text-slate-300">{session.players.length} players/items · {session.dice.length} dice · Updated {new Date(session.updatedAt).toLocaleString()}</span>
              </button>
              <Buttons variable="error" onClick={() => deleteSession(session)} label="Delete" ariaLabel={`Delete ${session.title}`} />
            </div>)}</div> : <p className="text-slate-500 dark:text-slate-300">No integrated sessions yet. Start one to keep its clock, dice, and tally together.</p>}
        </div>
      )}
    </section>
  );
}
