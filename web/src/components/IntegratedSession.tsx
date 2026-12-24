import { useEffect, useRef, useState } from "react";
import { Card, PageHeader } from "@freeappstore/sdk/ui";
import Buttons from "./Buttons";
import CurrentScoreSession from "./CurrentScoreSession";
import TimerWidget, { type SavedClock } from "./TimerWidget";
import DiceWidget from "./DiceWidget";
import { type ScoreSession } from "./ScoreSessions";
import { useLocalStorage } from "./useLocalStorage";
import { GAME_TIME_PRESETS } from "../constant/TimePresets";

type IntegratedRecord = ScoreSession & {
  clock: SavedClock;
  dice: number[];
  gamePresetId?: string;
  gamePresetSegmentIndex?: number;
  clockRevision?: number;
};

const newSession = (number: number): IntegratedRecord => {
  const now = Date.now();
  return {
    id: `${now}-${Math.random().toString(36).slice(2)}`,
    title: `Integrated Session ${number}`,
    players: [{ id: now, name: "Player 1", score: 0 }],
    createdAt: now,
    updatedAt: now,
    clock: {
      id: now,
      name: "Game Clock",
      mode: "stopwatch",
      time: 0,
      durationInput: "5:00",
      reminder: "",
    },
    dice: [1],
  };
};

export default function IntegratedSession() {
  const [sessions, setSessions] = useLocalStorage<IntegratedRecord[]>(
    "counters-integrated-sessions",
    [],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedTool, setExpandedTool] = useState<"clock" | "dice" | null>(
    null,
  );
  const [runningClockId, setRunningClockId] = useState<number | null>(null);
  const selected =
    sessions.find((session) => session.id === selectedId) ?? null;
  const selectedPreset = selected?.gamePresetId
    ? Object.values(GAME_TIME_PRESETS).find((preset) => preset.id === selected.gamePresetId)
    : undefined;
  const modalCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expandedTool) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    modalCloseRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpandedTool(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      previousFocus?.focus();
    };
  }, [expandedTool]);

  const updateSelected = (
    update: (session: IntegratedRecord) => IntegratedRecord,
  ) => {
    if (!selected) return;
    setSessions((current) =>
      current.map((session) =>
        session.id === selected.id
          ? { ...update(session), updatedAt: Date.now() }
          : session,
      ),
    );
  };

  const createSession = () => {
    const session = newSession(sessions.length + 1);
    setSessions((current) => [...current, session]);
    setSelectedId(session.id);
  };

  const deleteSession = (session: IntegratedRecord) => {
    if (
      !window.confirm(
        `Delete ${session.title || "this integrated session"}? This cannot be undone.`,
      )
    )
      return;
    setSessions((current) => current.filter((item) => item.id !== session.id));
    if (selectedId === session.id) setSelectedId(null);
  };

  const closeExpandedTool = () => setExpandedTool(null);
  const updateClock = (clock: SavedClock) =>
    updateSelected((session) => ({ ...session, clock }));

  const selectPreset = (presetId: string) => {
    const preset = Object.values(GAME_TIME_PRESETS).find((item) => item.id === presetId);
    if (!preset) {
      updateSelected((session) => ({
        ...session,
        gamePresetId: undefined,
        gamePresetSegmentIndex: undefined,
      }));
      return;
    }
    applyPresetSegment(preset, 0);
  };

  const applyPresetSegment = (preset: (typeof GAME_TIME_PRESETS)[string], index: number) => {
    const segment = preset.segments[index];
    if (!segment) return;
    const hours = Math.floor(segment.durationSeconds / 3600);
    const minutes = Math.floor((segment.durationSeconds % 3600) / 60);
    const seconds = segment.durationSeconds % 60;
    updateSelected((session) => ({
      ...session,
      gamePresetId: preset.id,
      gamePresetSegmentIndex: index,
      clockRevision: (session.clockRevision ?? 0) + 1,
      clock: {
        ...session.clock,
        name: `${preset.name} — ${segment.label}`,
        mode: "countdown",
        time: segment.durationSeconds,
        durationInput: `${hours}:${minutes}:${seconds}`,
      },
    }));
    setRunningClockId(null);
  };

  return (
    <section className="mt-8 grid grid-cols-1 gap-4">
      {selected ? (
        <>
          <div className="w-full">
            <Buttons
              variable="secondary"
              onClick={() => setSelectedId(null)}
              label="← All Sessions"
            />
          </div>
          <div className="grid min-w-0 grid-cols-1 content-center gap-3 sm:grid-cols-2">
              <TimerWidget
                compact
                key={`${selected.id}-clock-mirror`}
                savedClock={selected.clock}
                isRunning={runningClockId === selected.clock.id}
                onRunningChange={(running) => setRunningClockId(running ? selected.clock.id : null)}
                runTimer={false}
                minimized
                onExpand={() => setExpandedTool("clock")}
              />
              <div
                className={expandedTool === "clock" ? "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6" : "hidden"}
                onMouseDown={(event) => {
                  if (expandedTool === "clock" && event.target === event.currentTarget) closeExpandedTool();
                }}
              >
                <div className={expandedTool === "clock" ? "max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6" : ""}>
                  {expandedTool === "clock" && (
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h2 className="text-xl font-bold">Game Clock</h2>
                      <Buttons onClick={closeExpandedTool} label="Close" variable="transparent" />
                    </div>
                  )}
                  <TimerWidget
                    compact
                    key={selected.id}
                    savedClock={selected.clock}
                    clockRevision={selected.clockRevision ?? 0}
                    onClockChange={updateClock}
                    isRunning={runningClockId === selected.clock.id}
                    onRunningChange={(running) => setRunningClockId(running ? selected.clock.id : null)}
                    minimized={false}
                    onMinimize={closeExpandedTool}
                  />
                  {expandedTool === "clock" && (
                    <div className="mt-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <label className="flex flex-col gap-2 text-sm font-medium">
                        Game preset
                        <select
                          value={selectedPreset?.id ?? ""}
                          disabled={runningClockId === selected.clock.id}
                          onChange={(event) => selectPreset(event.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-base dark:border-slate-600 dark:bg-slate-800"
                        >
                          <option value="">No preset</option>
                          {Object.values(GAME_TIME_PRESETS).map((preset) => (
                            <option key={preset.id} value={preset.id}>{preset.name}</option>
                          ))}
                        </select>
                      </label>
                      {selectedPreset && (
                        <div className="mt-3 flex flex-col gap-3">
                          {selectedPreset.notes && <p className="text-sm text-slate-500 dark:text-slate-300">{selectedPreset.notes}</p>}
                          <label className="flex flex-col gap-2 text-sm font-medium">
                            Timer segment
                            <select
                              value={Math.min(selected?.gamePresetSegmentIndex ?? 0, selectedPreset.segments.length - 1)}
                              disabled={runningClockId === selected.clock.id}
                              onChange={(event) => applyPresetSegment(selectedPreset, Number(event.target.value))}
                              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-base dark:border-slate-600 dark:bg-slate-800"
                            >
                              {selectedPreset.segments.map((segment, index) => (
                                <option key={`${segment.label}-${index}`} value={index}>
                                  {index + 1}. {segment.label} ({segment.type}, {Math.floor(segment.durationSeconds / 60)}:{String(segment.durationSeconds % 60).padStart(2, "0")})
                                </option>
                              ))}
                            </select>
                          </label>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {selectedPreset.isTimeBased ? "Game timing preset" : "Match is score based; use these timers for intervals."} Select a segment to load it as a stopped countdown.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <DiceWidget
                compact
                key={`${selected.id}-dice`}
                dice={selected.dice}
                onDiceChange={(dice) =>
                  updateSelected((session) => ({ ...session, dice }))
                }
                minimized
                onExpand={() => setExpandedTool("dice")}
              />
          </div>
          <div className="flex flex-col gap-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/40 sm:p-4">
              <CurrentScoreSession
                selectedSession={selected}
                onUpdate={(update) =>
                  updateSelected((session) => ({
                    ...update(session),
                    clock: session.clock,
                    dice: session.dice,
                  }))
                }
              />
            </div>
          </div>

          {expandedTool === "dice" && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) closeExpandedTool();
              }}
            >
              <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="integrated-tool-title"
                className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 id="integrated-tool-title" className="text-xl font-bold">Dice</h2>
                  <Buttons
                    onClick={closeExpandedTool}
                    label="Close"
                    variable="transparent"
                    // ref={modalCloseRef}
                    />
                </div>
                {(
                  <DiceWidget
                    key={`${selected.id}-dice-settings`}
                    dice={selected.dice}
                    onDiceChange={(dice) =>
                      updateSelected((session) => ({ ...session, dice }))
                    }
                  />
                )}
              </section>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Saved Sessions</h2>
            <Buttons
              onClick={createSession}
              label="Start Integrated Session"
              variable="primary"
            />
          </div>
          {sessions.length ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {sessions.map((session) => (
                <Card
                  key={session.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-600 p-4 hover:bg-slate-300 dark:hover:bg-slate-700 select-none"
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left cursor-pointer"
                    onClick={() => setSelectedId(session.id)}
                  >
                    <span className="block truncate text-lg font-semibold">
                      {session.title || "Untitled Session"}
                    </span>
                    <span className="text-sm text-slate-500 dark:text-slate-300">
                      {session.players.length} players/items ·{" "}
                      {session.dice.length} dice · Updated{" "}
                      {new Date(session.updatedAt).toLocaleString()}
                    </span>
                  </button>
                  <Buttons
                    variable="error"
                    onClick={() => deleteSession(session)}
                    label="Delete"
                    ariaLabel={`Delete ${session.title}`}
                  />
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 dark:text-slate-300">
              No integrated sessions yet. Start one to keep its clock, dice, and
              tally together.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
