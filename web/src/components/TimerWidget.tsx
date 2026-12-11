import React, { useEffect, useState } from "react";
import Buttons from "./Buttons";
import { Trash } from "lucide-react";
import Inputs from "./Inputs";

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
  const [name, setName] = useState(savedClock?.name ?? initialName);
  const [mode, setMode] = useState<"stopwatch" | "countdown">(savedClock?.mode ?? "stopwatch");
  const [durationInput, setDurationInput] = useState(savedClock?.durationInput ?? "5:00");
  const [reminder, setReminder] = useState(savedClock?.reminder ?? "");
  const [reminderMessage, setReminderMessage] = useState("");

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      if (mode === "countdown") {
        setTime((current) => {
          if (current <= 1) {
            window.clearInterval(timer);
            setIsRunning(false);
            setReminderMessage(reminder || `${name || "Timer"} is complete.`);
            return 0;
          }
          return current - 1;
        });
      } else {
        setTime((current) => current + 1);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode, name, reminder]);

  useEffect(() => {
    if (!savedClock || !onClockChange) return;
    onClockChange({ ...savedClock, name, mode, time, durationInput, reminder });
  }, [name, mode, time, durationInput, reminder]);

  const parseDuration = (value: string) => {
    const parts = value.trim().split(":");
    if (parts.length < 1 || parts.length > 3 || parts.some((part) => !/^\d+$/.test(part))) return null;
    const seconds = parts.reduce((total, part) => total * 60 + Number(part), 0);
    return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : null;
  };

  const startClock = () => {
    setReminderMessage("");
    if (mode === "countdown") {
      const duration = parseDuration(durationInput);
      if (duration === null) {
        setReminderMessage("Enter a valid duration (MM:SS or HH:MM:SS) to start.");
        return;
      }
      if (time <= 0) setTime(duration);
    }
    setIsRunning(true);
  };

  const resetClock = () => {
    setIsRunning(false);
    setTime(mode === "countdown" ? parseDuration(durationInput) ?? 0 : 0);
    setReminderMessage("");
  };

  const changeMode = (nextMode: "stopwatch" | "countdown") => {
    setIsRunning(false);
    setMode(nextMode);
    setReminderMessage("");
    if (nextMode === "stopwatch") setTime(0);
    else setTime(parseDuration(durationInput) ?? 0);
  };

  return (
    <div className="rounded-xl bg-slate-800 p-4 shadow-lg shadow-slate-100/50">
      <div className="relative flex flex-col items-center justify-center gap-3">
        <Buttons
          onClick={() => removeClock?.()}
          label={<Trash size={20} />}
          bgColor="bg-transparent"
          disabled={disabled}
          customClassName="absolute top-0 right-0"
        />
        <Inputs
          width="w-60"
          textAlign="text-center"
          fontWeight="font-bold"
          fontSize="text-2xl"
          backgroundColor="bg-slate-100/10"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <div className="flex gap-2" role="group" aria-label="Clock mode">
          <Buttons onClick={() => changeMode("stopwatch")} label="Stopwatch" bgColor={mode === "stopwatch" ? "bg-blue-600" : "bg-gray-700/50"} />
          <Buttons onClick={() => changeMode("countdown")} label="Countdown" bgColor={mode === "countdown" ? "bg-blue-600" : "bg-gray-700/50"} />
        </div>

        {mode === "countdown" && (
          <div className="w-full max-w-sm flex flex-col gap-3">
            <Inputs
              label="Duration (MM:SS or HH:MM:SS)"
              value={durationInput}
              onChange={(event) => {
                setDurationInput(event.target.value);
                if (!isRunning) setTime(parseDuration(event.target.value) ?? 0);
              }}
            />
            <Inputs
              label="Reminder message"
              value={reminder}
              onChange={(event) => setReminder(event.target.value)}
            />
          </div>
        )}

        <div className="m-2 flex h-20 w-60 items-center justify-center rounded-lg border-2 text-center text-4xl font-semibold">
          <p role="timer" aria-live="off">{formatTime(time)}</p>
        </div>

        <div className="flex gap-4">
          <Buttons
            customClassName="w-24"
            bgColor={isRunning ? "bg-red-500" : "bg-green-600"}
            onClick={() => isRunning ? setIsRunning(false) : startClock()}
            label={isRunning ? "Stop" : "Start"}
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
    </div>
  );
}
