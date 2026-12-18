import React from "react";
import { useLocalStorage } from "./useLocalStorage";
import Buttons from "./Buttons";

type DiceWidgetProps = {
  dice?: number[];
  onDiceChange?: (dice: number[]) => void;
  compact?: boolean;
  minimized?: boolean;
  onExpand?: () => void;
};

type DiceFacesProps = {
  dice: number[];
  compact: boolean;
  onRoll: () => void;
};

function DiceFaces({ dice, compact, onRoll }: DiceFacesProps) {
  const dieSize = compact
    ? "size-14 text-2xl"
    : "size-14 text-3xl sm:size-20 sm:text-4xl";

  return (
    <button
      type="button"
      onClick={onRoll}
      aria-label={`Roll ${dice.length} ${dice.length === 1 ? "die" : "dice"}`}
      className={`flex min-w-0 items-center justify-center gap-1 rounded-lg p-1 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:bg-slate-800 ${compact ? "shrink-0" : "w-full p-2 hover:bg-slate-800/10 dark:hover:bg-slate-100/10"}`}
    >
      <span
        className={`flex w-full flex-wrap items-center justify-center ${compact ? "gap-2" : "max-w-lg gap-3 sm:gap-4"}`}
      >
        {dice.map((value, index) => (
          <span
            key={index}
            className={`flex shrink-0 items-center justify-center rounded-lg border font-semibold tabular-nums ${dieSize}`}
            aria-hidden="true"
          >
            {value}
          </span>
        ))}
      </span>
    </button>
  );
}

type DiceTotalProps = { total: number; compact: boolean };

function DiceTotal({ total, compact }: DiceTotalProps) {
  return (
    <div className={`flex items-center ${compact ? "gap-2" : "flex-col"}`}>
      <p className={`font-bold ${compact ? "text-sm" : "my-3 text-xl"}`}>
        Dice Total:
      </p>
      <p
        className={`font-bold tabular-nums ${compact ? "text-2xl" : "my-3 text-6xl"}`}
      >
        {total}
      </p>
    </div>
  );
}

type DiceActionsProps = {
  compact: boolean;
  canAdd: boolean;
  canRemove: boolean;
  onAdd: () => void;
  onRemove: () => void;
  onRoll: () => void;
  onExpand?: () => void;
};

function DiceActions({
  compact,
  canAdd,
  canRemove,
  onAdd,
  onRemove,
  onRoll,
  onExpand,
}: DiceActionsProps) {
  const buttonSize = compact ? "px-2 py-1.5" : "w-full sm:w-40";
  const fontSize = compact ? "text-sm" : "text-base sm:text-xl";

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {!onExpand && (
        <Buttons
          onClick={onAdd}
          label="Add a Die"
          variable="success"
          customClassName={buttonSize}
          fontSize={fontSize}
          disabled={!canAdd}
        />
      )}
      {!onExpand && (
        <Buttons
          onClick={onRemove}
          label="Remove a Die"
          variable="error"
          customClassName={buttonSize}
          fontSize={fontSize}
          disabled={!canRemove}
        />
      )}

      {compact && (
        <Buttons
          onClick={onRoll}
          label="Roll"
          variable="success"
          customClassName={buttonSize}
          fontSize={fontSize}
        />
      )}
      {onExpand && (
        <Buttons
          onClick={onExpand}
          label="Settings"
          variable="secondary"
          customClassName={buttonSize}
          fontSize={fontSize}
          ariaLabel="Expand dice controls"
        />
      )}
    </div>
  );
}

export default function DiceWidget({
  dice: controlledDice,
  onDiceChange,
  compact = false,
  minimized = false,
  onExpand,
}: DiceWidgetProps) {
  const [storedDice, setStoredDice] = useLocalStorage<number[]>(
    "counters-dice",
    [1],
  );
  const dice = controlledDice ?? storedDice;
  const setDice = (update: (current: number[]) => number[]) => {
    const next = update(dice);
    if (onDiceChange) onDiceChange(next);
    else setStoredDice(next);
  };

  const addDice = () => {
    setDice((currentDice) =>
      currentDice.length >= 4 ? currentDice : [...currentDice, 1],
    );
  };
  const removeDie = () => {
    setDice((currentDice) =>
      currentDice.length <= 1 ? currentDice : currentDice.slice(0, -1),
    );
  };
  const rollDice = () => {
    setDice((currentDice) =>
      currentDice.map(() => Math.floor(Math.random() * 6) + 1),
    );
  };
  const total = dice.reduce((sum, value) => sum + value, 0);
  const canAdd = dice.length < 4;
  const canRemove = dice.length > 1;

  return minimized ? (
    <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-2">
        <DiceFaces dice={dice} compact onRoll={rollDice} />
        <p className="truncate text-sm font-semibold tabular-nums">
          Total: {total}
        </p>
      </div>
      <DiceActions
        compact
        canAdd={canAdd}
        canRemove={canRemove}
        onAdd={addDice}
        onRemove={removeDie}
        onRoll={rollDice}
        onExpand={onExpand}
      />
    </div>
  ) : (
    <>
      <div
        className={`grid min-w-0 select-none place-content-center gap-3 ${compact ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-2"}`}
      >
        <div
          className={`flex items-center justify-center ${compact ? "min-h-24" : "min-h-40 sm:min-h-60 lg:min-h-80"}`}
        >
          <DiceFaces dice={dice} compact={compact} onRoll={rollDice} />
        </div>
        <div className="flex flex-col items-center justify-center gap-4">
          <DiceTotal total={total} compact={compact} />
          <DiceActions
            compact={compact}
            canAdd={canAdd}
            canRemove={canRemove}
            onAdd={addDice}
            onRemove={removeDie}
            onRoll={rollDice}
          />
          {!compact && (
            <p className="min-h-5 text-center text-sm text-slate-500 dark:text-slate-300">
              {dice.length >= 4
                ? "Maximum of 4 dice."
                : dice.length <= 1
                  ? "Minimum of 1 die."
                  : "Tap the dice to roll."}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
