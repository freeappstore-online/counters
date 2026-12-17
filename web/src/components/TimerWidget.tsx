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
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export default function TimerWidget({
  initialName = "Game Clock",
  savedClock,
  onClockChange,
  removeClock,
  disabled,
}: TimerWidgetProps) {
  const [time, setTime] = useState(savedClock?.time ?? 0);
  const [isRunning, setIsRunning] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [name, setName] = useState(savedClock?.name ?? initialName);
  const [mode, setMode] = useState<"stopwatch" | "countdown">(savedClock?.mode ?? "stopwatch");
  const [durationInput, setDurationInput] = useState(savedClock?.durationInput ?? "5:00");
  const [reminderMessage, setReminderMessage] = useState("");

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      if (mode === "countdown") {
        setTime((current) => {
          if (current <= 1) {
            window.clearInterval(timer);
            setIsRunning(false);
            setHasCompleted(true);
            return 0;
          }
          return current - 1;
        });
      } else {
        setTime((current) => current + 1);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode, name]);

  useEffect(() => {
    if (!savedClock || !onClockChange) return;
    onClockChange({ ...savedClock, name, mode, time, durationInput });
  }, [name, mode, time, durationInput]);

  const parseDuration = (value: string) => {
    const parts = value.trim().split(":");
    if (parts.length < 1 || parts.length > 3 || parts.some((part) => !/^\d+$/.test(part))) return null;
    const seconds = parts.reduce((total, part) => total * 60 + Number(part), 0);
    return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : null;
  };

  const startClock = () => {
    if (hasCompleted) {
      setHasCompleted(false);
      setHasStarted(false);
      return;
    }
    setReminderMessage("");
    if (mode === "countdown") {
      const duration = parseDuration(durationInput);
      if (duration === null) {
        setReminderMessage("Enter a valid duration (MM:SS or HH:MM:SS) to start.");
        return;
      }
      if (time <= 0) setTime(duration);
    }
    setHasStarted(true);
    setIsRunning(true);
  };

  const resetClock = () => {
    setIsRunning(false);
    setHasCompleted(false);
    setHasStarted(false);
    setTime(mode === "countdown" ? parseDuration(durationInput) ?? 0 : 0);
    setReminderMessage("");
  };

  const changeMode = (nextMode: "stopwatch" | "countdown") => {
    setIsRunning(false);
    setHasCompleted(false);
    setHasStarted(false);
    setMode(nextMode);
    setReminderMessage("");
    if (nextMode === "stopwatch") setTime(0);
    else setTime(parseDuration(durationInput) ?? 0);
  };

  return (
    <Card className="rounded-xl p-4 shadow-lg shadow-slate-100/50">
      <div className="relative flex flex-col items-center justify-center gap-3">
        {removeClock && <Buttons
          onClick={removeClock}
          label={<Trash size={20} />}
          variable="transparent"
          disabled={disabled}
          customClassName="absolute top-0 right-0"
        />}
        <Inputs
          width="w-60"
          textAlign="text-center"
          fontWeight="font-bold"
          fontSize="text-2xl"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <div className="flex gap-2" role="group" aria-label="Clock mode">
          <Buttons onClick={() => changeMode("stopwatch")} label="Stopwatch" variable={mode === "stopwatch" ? "primary" : "secondary"} />
          <Buttons onClick={() => changeMode("countdown")} label="Countdown" variable={mode === "countdown" ? "primary" : "secondary"} />
        </div>

        {mode === "countdown" && (
          <div className="w-60 max-w-sm flex flex-col gap-3">
            <Inputs
              label="Duration (MM:SS or HH:MM:SS)"
              textAlign="text-center"
              value={durationInput}
              onChange={(event) => {
                setDurationInput(event.target.value);
                if (!isRunning) {
                  setTime(parseDuration(event.target.value) ?? 0);
                  setHasStarted(false);
                }
              }}
            />
          </div>
        )}

        <div className={`m-2 flex h-20 w-60 items-center justify-center rounded-lg border-2 text-center text-4xl font-semibold ${hasCompleted ? "border-red-500" : "border-slate-500"}`}>
          <p role="timer" aria-live="off">{formatTime(time)}</p>
        </div>

        <div className="flex gap-4">
          <Buttons
            customClassName="w-24"
            variable={isRunning || hasCompleted ? "error" : "success"}
            onClick={() => isRunning ? setIsRunning(false) : startClock()}
            label={isRunning || hasCompleted ? "Stop" : (mode === "countdown" ? hasStarted : time > 0) ? "Resume" : "Start"}
          />
          <Buttons
            customClassName="w-24"
            onClick={resetClock}
            label="Reset"
          />
        </div>
        {reminderMessage && (
          <p className="rounded-md bg-amber-500/20 px-4 py-2 text-center text-amber-100" role="status" aria-live="polite">
            {reminderMessage}
          </p>
        )}
      </div>
    </Card>
  );
}
