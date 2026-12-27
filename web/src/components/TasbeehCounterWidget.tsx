import React from "react";
import Buttons from "./Buttons";
import { Card } from "@freeappstore/sdk/ui";
import Inputs from "./Inputs";
import { useLocalStorage } from "./useLocalStorage";

const TashbeehPredefinedValues = [33, 99, 100, 1000];

type TasbeehSession = {
  current: number;
  target: number;
  cycles: number;
  selectedPreset?: number | null;
};

const initialSession: TasbeehSession = { current: 0, target: 0, cycles: 0 };

export default function TasbeehCounterWidget() {
  const [session, setSession] = useLocalStorage<TasbeehSession>(
    "counters-tashbeeh-session",
    initialSession,
  );
  const [customValue, setCustomValue] = React.useState("");
  const { current, target, cycles } = session;
  const percentage = target == 0 ? 0 : Math.min((current / target) * 100, 100);

  const chooseTarget = (value: number) => {
    if (!Number.isSafeInteger(value) || value <= 0) return;
    setSession((saved) => ({ ...saved, target: value, selectedPreset: value }));
    setCustomValue("")
  };

  const customValueEntered = (value: number) => {
    if (!Number.isSafeInteger(value) || value <= 0) return;
    setSession((saved) => ({ ...saved, target: value, selectedPreset: null }));
  };

  

  const increment = () => {
    setSession((saved) => {
      if (saved.current + 1 >= saved.target) {
        return { ...saved, current: 0, cycles: saved.cycles + 1 };
      }
      return { ...saved, current: saved.current + 1 };
    });
  };

  const decrement = () =>
    setSession((saved) => ({
      ...saved,
      current: Math.max(0, saved.current - 1),
    }));

  const emptyTarget = target == 0;

  const resetCurrent = () => {
    if (window.confirm("Are you sure you want to reset the current count?")) {
      setSession((saved) => {
        return { ...saved, current: 0 };
      });
    }
  };

  const resetAll = () => {
    if (window.confirm("Are you sure you want to reset all?")) {
      setSession(initialSession);
      setCustomValue("");
    }
  };

  return (
    <Card className="flex flex-col items-center justify-center gap-4 rounded-xl p-4">
      <p>Choose a number to continue</p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {TashbeehPredefinedValues.map((value) => (
          <Buttons
            key={value}
            onClick={() => chooseTarget(value)}
            label={value}
            variable={
              session.selectedPreset === value ? "primary" : "secondary"
            }
            customClassName={`font-bold ${session.selectedPreset === value ? "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900" : ""}`}
            fontSize="text-2xl"
            ariaPressed={session.selectedPreset === value}
          />
        ))}
        <Inputs
          type="number"
          min={1}
          step={1}
          value={customValue}
          onChange={(event) => {
            const value = event.target.value;
            setCustomValue(value);
            if (value !== "") customValueEntered(Number(value));
          }}
          placeholder="Enter custom value"
          fontSize="text-2xl"
          width="w-40"
        />
      </div>
      <button
        type="button"
        className="relative size-80 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500
        disabled:cursor-not-allowed"
        onClick={increment}
        disabled={emptyTarget}
        aria-label={`Tasbeeh count ${current} of ${target}. Press to count.`}
      >
        <svg
          className="size-80 -rotate-90"
          viewBox="0 0 36 36"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            className="stroke-current text-gray-200 dark:text-neutral-500"
            strokeWidth="3"
          />
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            className="stroke-current text-blue-600 transition-all duration-500 dark:text-blue-500"
            strokeWidth="3"
            strokeDasharray={`${percentage} 100`}
            strokeLinecap="round"
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 select-none">
          <p className="text-center text-4xl font-bold text-slate-100">
            <span className="text-blue-600 dark:text-blue-500">{current}</span>{" "}
            /{" "}
            <span className="text-gray-500 dark:text-neutral-300">
              {target}
            </span>
          </p>
          <p className="text-center w-40">
            {emptyTarget
              ? "Please set a number from selection."
              : "Press here to count."}
          </p>
          {!emptyTarget ? (
            <p>
              Cycles: <span className="font-bold">{cycles}</span>
            </p>
          ) : (
            ""
          )}
        </div>
      </button>
      <div className="flex flex-col items-center justify-center gap-4">
        <Buttons
          onClick={decrement}
          label="-1"
          variable="secondary"
          fontSize="text-2xl"
          customClassName="w-40"
          disabled={current === 0}
        />
        <div className="flex gap-4">
          <Buttons
            onClick={resetCurrent}
            label="Reset Current"
            variable="secondary"
            customClassName="w-40"
          />
          <Buttons
            onClick={resetAll}
            label="Reset All"
            variable="error"
            customClassName="w-40"
          />
        </div>
      </div>
    </Card>
  );
}
