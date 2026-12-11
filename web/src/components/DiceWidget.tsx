import React from "react";
import { useLocalStorage } from "./useLocalStorage";
import Buttons from "./Buttons";

export default function DiceWidget() {
  const [dice, setDice] = useLocalStorage<number[]>("counters-dice", [1]);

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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-center justify-center h-full select-none">
        <div
          className="flex h-100 items-center justify-center hover:bg-slate-100/10 p-2 rounded-lg cursor-pointer transition-all duration-200 ease-in-out"
          onClick={rollDice}
        >
          <div className="grid h-100 grid-cols-2 place-content-center gap-4">
            {dice.map((value, index) => (
              <div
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
          <div className="flex lg:flex-col items-center justify-center gap-2">
            <Buttons
              onClick={addDice}
              label="Add a Die"
              bgColor="bg-green-600"
            />
            <Buttons
              onClick={removeDie}
              label="Remove a Die"
              bgColor="bg-red-600"
            />
          </div>
          {dice.length >= 4 && (
              <p className="text-sm text-slate-300">Maximum of 4 dice.</p>
            )}
            {dice.length <= 1 && (
              <p className="text-sm text-slate-300">Minimum of 1 dice.</p>
            )}
        </div>
      </div>
    </>
  );
}
