import React, { useEffect, useState } from "react";
import Buttons from "./Buttons";
import { Trash } from "lucide-react";
import Inputs from "./Inputs";
import { Card } from "@freeappstore/sdk/ui";

type TimerWidgetProps = {
  initialName?: string;
  savedClock?: SavedClock;
  onClockChange?: (clock: SavedClock) => void;
  removeClock?: () => void;
  disabled?: boolean;
  compact?: boolean;
  minimized?: boolean;
  onExpand?: () => void;
  onMinimize?: () => void;
  isRunning?: boolean;
  onRunningChange?: (running: boolean) => void;
  controlledTime?: number;
  onTimeChange?: (time: number) => void;
  runTimer?: boolean;
  /** Increment to force the widget to adopt an externally applied clock setup. */
  clockRevision?: number;
};

export type SavedClock = {
  id: number;
  name: string;
  mode: "stopwatch" | "countdown";
  time: number;
  durationInput: string;
  reminder: string;
  removedAt?: number;
};

function formatTime(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export default function TimerWidget({
  initialName = "Game Clock",
  savedClock,
  onClockChange,
  removeClock,
  disabled,
  compact = false,
  minimized = false,
  onExpand,
  onMinimize,
  isRunning: controlledRunning,
  onRunningChange,
  controlledTime,
  onTimeChange,
  runTimer = true,
  clockRevision = 0,
}: TimerWidgetProps) {
  const [localTime, setLocalTime] = useState(savedClock?.time ?? 0);
  const time = controlledTime ?? localTime;
  const timeRef = React.useRef(time);
  const [localRunning, setLocalRunning] = useState(false);
  const isRunning = controlledRunning ?? localRunning;
  const setIsRunning = onRunningChange ?? setLocalRunning;
  const [hasCompleted, setHasCompleted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [name, setName] = useState(savedClock?.name ?? initialName);
  const [mode, setMode] = useState<"stopwatch" | "countdown">(
    savedClock?.mode ?? "stopwatch",
  );
  const [durationInput, setDurationInput] = useState(savedClock?.durationInput ?? "0:0:0");
  const durationParts = durationInput.split(":");
  const initialMinutes = durationParts.length === 1 ? durationParts[0] : durationParts[durationParts.length - 2] ?? "0";
  const initialSeconds = durationParts.length === 1 ? "0" : durationParts[durationParts.length - 1] ?? "0";
  const [durationHours, setDurationHours] = useState(durationParts.length === 3 ? durationParts[0] : "0");
  const [durationMinutes, setDurationMinutes] = useState(initialMinutes);
  const [durationSeconds, setDurationSeconds] = useState(initialSeconds);
  const [reminderMessage, setReminderMessage] = useState("");
  const syncedRevision = React.useRef(clockRevision);
  const publishedRevision = React.useRef(clockRevision);

  const updateTime = (next: number | ((current: number) => number)) => {
    const value = typeof next === "function" ? next(timeRef.current) : next;
    timeRef.current = value;
    if (onTimeChange) onTimeChange(value);
    else setLocalTime(value);
  };

  useEffect(() => {
    timeRef.current = time;
  }, [time]);

  useEffect(() => {
    if (!savedClock) return;
    setName(savedClock.name);
    setMode(savedClock.mode);
    setDurationInput(savedClock.durationInput);
    const parts = savedClock.durationInput.split(":");
    setDurationHours(parts.length === 3 ? parts[0] : "0");
    setDurationMinutes(parts.length === 1 ? parts[0] : parts[parts.length - 2] ?? "0");
    setDurationSeconds(parts.length === 1 ? "0" : parts[parts.length - 1] ?? "0");
    // Time is already controlled by the parent when onTimeChange is provided.
    // Copying each savedClock tick back here races with the interval and makes
    // the display jump between adjacent seconds. Only seed local time when
    // this widget owns its clock.
    if (syncedRevision.current !== clockRevision) {
      syncedRevision.current = clockRevision;
      timeRef.current = savedClock.time;
      setLocalTime(savedClock.time);
      setHasStarted(false);
      setHasCompleted(false);
      setReminderMessage("");
    } else if (!onTimeChange && timeRef.current !== savedClock.time) {
      timeRef.current = savedClock.time;
      setLocalTime(savedClock.time);
    }
  }, [savedClock?.id, savedClock?.name, savedClock?.mode, savedClock?.time, savedClock?.durationInput, clockRevision]);

  useEffect(() => {
    if (!isRunning || !runTimer) return;

    const timer = window.setInterval(() => {
      if (mode === "countdown") {
        updateTime((current) => {
          if (current <= 1) {
            window.clearInterval(timer);
            setIsRunning(false);
            setHasCompleted(true);
            return 0;
          }
          return current - 1;
        });
      } else {
        updateTime((current) => current + 1);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode, runTimer]);

  const lastPublishedTime = React.useRef(savedClock?.time);

  useEffect(() => {
    if (!savedClock || !onClockChange) return;
    if (publishedRevision.current !== clockRevision) {
      publishedRevision.current = clockRevision;
      return;
    }
    if (
      savedClock.name === name &&
      savedClock.mode === mode &&
      savedClock.time === time &&
      savedClock.durationInput === durationInput
    )
      return;
    if (lastPublishedTime.current !== time) lastPublishedTime.current = time;
    onClockChange({ ...savedClock, name, mode, time, durationInput });
  }, [name, mode, time, durationInput, savedClock?.id, onClockChange, clockRevision]);

  const parseDuration = (hours: string, minutes: string, seconds: string) => {
    if (![hours, minutes, seconds].every((part) => /^\d+$/.test(part))) return null;
    const total = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
    return Number.isSafeInteger(total) && total > 0 ? total : null;
  };
  const updateDuration = (hours: string, minutes: string, seconds: string) => {
    setDurationHours(hours);
    setDurationMinutes(minutes);
    setDurationSeconds(seconds);
    const serialized = `${hours}:${minutes}:${seconds}`;
    setDurationInput(serialized);
    if (!isRunning) {
      updateTime(mode === "countdown" ? parseDuration(hours, minutes, seconds) ?? 0 : time);
      setHasStarted(false);
      setHasCompleted(false);
    }
  };

  const startClock = () => {
    if (hasCompleted) {
      setHasCompleted(false);
      setHasStarted(false);
      return;
    }
    setReminderMessage("");
    if (mode === "countdown") {
      const duration = parseDuration(durationHours, durationMinutes, durationSeconds);
      if (duration === null) {
        setReminderMessage(
          "Enter a valid duration (MM:SS or HH:MM:SS) to start.",
        );
        return;
      }
      if (time <= 0) updateTime(duration);
    }
    setHasStarted(true);
    setIsRunning(true);
  };

  const toggleClock = () => {
    if (isRunning) setIsRunning(false);
    else startClock();
  };

  const changeMode = (nextMode: "stopwatch" | "countdown") => {
    if (isRunning) return;
    if (nextMode === mode) return;
    setIsRunning(false);
    setHasCompleted(false);
    setHasStarted(false);
    setMode(nextMode);
    setReminderMessage("");
    updateTime(nextMode === "countdown"
      ? parseDuration(durationHours, durationMinutes, durationSeconds) ?? 0
      : 0);
  };

  const resetClock = () => {
    setIsRunning(false);
    setHasCompleted(false);
    setHasStarted(false);
    setMode("stopwatch");
    setDurationInput("0:0:0");
    setDurationHours("0");
    setDurationMinutes("0");
    setDurationSeconds("0");
    updateTime(0);
    setReminderMessage("");
  };

  return (
    <Card
      className={`rounded-xl shadow-lg shadow-slate-100/50 ${minimized ? "p-2" : compact ? "p-3" : "p-4"}`}
    >
      {minimized ? (
        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
              {name}
            </p>
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {mode === "countdown"
                ? `Countdown · ${durationHours.padStart(2, "0")}:${durationMinutes.padStart(2, "0")}:${durationSeconds.padStart(2, "0")}`
                : "Stopwatch"}
            </p>
            <p
              className={`font-mono text-xl font-semibold tabular-nums ${hasCompleted ? "text-red-600 dark:text-red-400" : ""}`}
              role="timer"
              aria-live="off"
            >
              {formatTime(time)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Buttons
              customClassName="px-3 py-1.5"
              fontSize="text-sm"
              variable={isRunning || hasCompleted ? "error" : "success"}
              onClick={toggleClock}
              label={
                isRunning || hasCompleted
                  ? "Stop"
                  : (mode === "countdown" ? hasStarted : time > 0)
                    ? "Resume"
                    : "Start"
              }
            />
            <Buttons
              customClassName="px-2 py-1.5"
              fontSize="text-sm"
              variable="secondary"
              onClick={onExpand ?? (() => {})}
              label="Settings"
              ariaLabel="Expand clock settings"
            />
          </div>
        </div>
      ) : (
        <div
          className={`relative flex min-w-0 flex-col items-center justify-center ${compact ? "gap-2" : "gap-3"}`}
        >
          {onMinimize && (
            <Buttons
              customClassName="absolute right-0 top-0 px-2 py-1.5"
              fontSize="text-sm"
              variable="secondary"
              onClick={onMinimize}
              label="Minimise"
              ariaLabel="Minimise clock"
            />
          )}
          <div className="flex gap-2 justify-center w-full max-w-60">
            <Inputs
              width="w-full"
              textAlign="text-center"
              fontWeight="font-bold"
              fontSize={"text-xl"}
              value={name}
              disabled={isRunning}
              onChange={(event) => setName(event.target.value)}
            />
            {removeClock && (
              <Buttons
                onClick={removeClock}
                label={<Trash size={20} />}
                variable="transparent"
                disabled={disabled}
              />
            )}
          </div>

          <div
            className="flex max-w-full flex-wrap justify-center gap-2"
            role="group"
            aria-label="Clock mode"
          >
            <Buttons
              onClick={() => changeMode("stopwatch")}
              label="Stopwatch"
              variable={mode === "stopwatch" ? "primary" : "secondary"}
              disabled={isRunning}
            />
            <Buttons
              onClick={() => changeMode("countdown")}
              label="Countdown"
              variable={mode === "countdown" ? "primary" : "secondary"}
              disabled={isRunning}
            />
          </div>

          {mode === "countdown" && (
            <div className="flex w-full max-w-60 flex-col gap-3">
              <fieldset className="grid grid-cols-3 gap-2">
                <legend className="mb-1 text-sm">Countdown duration</legend>
                {([
                  ["Hours", durationHours, (value: string) => updateDuration(value, durationMinutes, durationSeconds)],
                  ["Minutes", durationMinutes, (value: string) => updateDuration(durationHours, value, durationSeconds)],
                  ["Seconds", durationSeconds, (value: string) => updateDuration(durationHours, durationMinutes, value)],
                ] as const).map(([label, value, onChange]) => (
                  <label key={label} className="text-center text-xs text-slate-500 dark:text-slate-400">
                    {label}
                    <input
                      aria-label={label}
                      type="number"
                      min="0"
                      step="1"
                      inputMode="numeric"
                      value={value}
                      disabled={isRunning}
                      onChange={(event) => onChange(event.target.value)}
                      className="mt-1 w-full rounded bg-slate-800/10 px-2 py-2 text-center text-base text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-100/10 dark:text-slate-100"
                    />
                  </label>
                ))}
              </fieldset>
            </div>
          )}

          <div
            className={`flex w-full max-w-60 items-center justify-center rounded-lg border-2 text-center font-semibold tabular-nums ${compact ? "my-1 h-14 text-2xl" : "m-2 h-20 text-2xl md:text-4xl"} ${hasCompleted ? "border-red-500" : "border-slate-500"}`}
          >
            <p role="timer" aria-live="off">
              {formatTime(time)}
            </p>
          </div>

          <div className="flex w-full justify-center gap-3">
            <Buttons
              customClassName="w-24"
              variable={isRunning || hasCompleted ? "error" : "success"}
              onClick={toggleClock}
              label={
                isRunning || hasCompleted
                  ? "Stop"
                  : (mode === "countdown" ? hasStarted : time > 0)
                    ? "Resume"
                    : "Start"
              }
            />
            {!isRunning && (
              <Buttons
                customClassName="w-24"
                variable="secondary"
                onClick={resetClock}
                label="Reset"
              />
            )}
          </div>
          {reminderMessage && (
            <p
              className="rounded-md bg-amber-500/20 px-4 py-2 text-center text-amber-100"
              role="status"
              aria-live="polite"
            >
              {reminderMessage}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
