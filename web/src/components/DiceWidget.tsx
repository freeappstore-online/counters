import React from "react";
import { useLocalStorage } from "./useLocalStorage";
import Buttons from "./Buttons";

type DiceWidgetProps = { dice?: number[]; onDiceChange?: (dice: number[]) => void };

export default function DiceWidget({ dice: controlledDice, onDiceChange }: DiceWidgetProps) {
  const [storedDice, setStoredDice] = useLocalStorage<number[]>("counters-dice", [1]);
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

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 place-content-center select-none">
          <div
          className="flex h-60 md:h-100 items-center justify-center hover:bg-slate-800/10 dark:hover:bg-slate-100/10 p-2 rounded-lg cursor-pointer transition-all duration-200 ease-in-out"
          onClick={rollDice}
        >
          <div className="flex flex-wrap items-center justify-center w-60 gap-4">
              {dice.map((value, index) => (
              <div
                key={index}
                className="flex items-center justify-center m-2 w-20 h-20 text-4xl font-semibold border rounded-lg"
                aria-label={`Die ${index + 1}: ${value}`}
              >
                {value}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-center justify-center gap-4 ">
          <div className="flex flex-col items-center">
            <p className="my-3 text-xl font-bold">Total: </p>
            <p className="my-3 text-6xl font-bold">{total}</p>
          </div>
          <div className="flex flex-col items-center justify-center gap-4">
            <Buttons
              onClick={addDice}
              label="Add a Die"
              variable="success"
              customClassName="w-full md:w-40"
              fontSize="text-xl"
            />
            <Buttons
              onClick={removeDie}
              label="Remove a Die"
              variable="error"
              fontSize="text-xl"
              customClassName="w-full md:w-40"
            />
          </div>
          <div className="h-20">
            <p className="text-sm text-slate-500 dark:text-slate-300">
              {dice.length >= 4 && "Maximum of 4 dice."}
              {dice.length <= 1 && "Minimum of 1 dice."}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
