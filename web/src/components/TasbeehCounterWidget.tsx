import React from "react";
import Buttons from "./Buttons";
import { Card } from "@freeappstore/sdk/ui";

const TashbeehPredefinedValues = [33, 99, 100, 1000];

export default function TasbeehCounterWidget() {
  const [currNum, setCurrNum] = React.useState<number>(0);
  const [TotalNum, setTotalNum] = React.useState<number>(100);
  const [cycleCompleted, setCycleCompleted] = React.useState<number>(0);

  const convertToPercentage = (currNum / TotalNum) * 100;

  // return to zero when a cycle is completed
  React.useEffect(() => {
    if (currNum >= TotalNum) {
      setCurrNum(0);
      setCycleCompleted(cycleCompleted + 1);
    }
  }, [currNum, TotalNum, cycleCompleted]);

  const resetAll = () => {
    if (confirm("Are you sure you want to reset all?")) {
      setCurrNum(0);
      setTotalNum(100);
      setCycleCompleted(0);
    }
  };

  return (
    <Card className="flex flex-col items-center justify-center gap-4 p-4 rounded-xl">
      <p>Choose a number to continue</p>
      <div className="flex gap-4 flex-wrap justify-center">
        {TashbeehPredefinedValues.map((value) => (
          <Buttons
            key={value}
            onClick={() => setTotalNum(value)}
            label={value}
            variable="primary"
            customClassName="font-bold"
            fontSize="text-2xl"
          />
        ))}
      </div>
      <div
        className="relative size-80 cursor-pointer"
        onClick={() => setCurrNum(currNum + 1)}
      >
        <svg
          className="size-80 -rotate-90"
          viewBox="0 0 36 36"
          xmlns="http://w3.org"
        >
          {/* Background Circle */}
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            className="stroke-current text-gray-200 dark:text-neutral-500"
            stroke-width="3"
          ></circle>
          {/* Progress Circle */}
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            className="stroke-current text-blue-600 dark:text-blue-500 transition-all duration-500"
            stroke-width="3"
            stroke-dasharray={`${convertToPercentage} 100`}
            stroke-linecap="round"
          ></circle>
        </svg>
        {/* Percentage Text */}
        <div className="absolute translate-x-20 inset-0 flex flex-col items-center justify-center w-40 select-none gap-2">
          <p className="text-center text-4xl font-bold text-slate-100">
            <span className="text-blue-600 dark:text-blue-500">{currNum}</span>{" "}
            /{" "}
            <span className="text-gray-200 dark:text-neutral-500">
              {TotalNum}
            </span>
          </p>
          <p className="text-center ">Press here to move to the next one.</p>
          <p>
            Cycles: <span className="font-bold">{cycleCompleted}</span>
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-4 items-center justify-center">
        <Buttons
          onClick={() => setCurrNum(currNum - 1)}
          label="-1"
          variable="secondary"
          fontSize="text-2xl"
          customClassName="w-30"
        />
        <Buttons
          onClick={resetAll}
          label="Reset All"
          variable="error"
          customClassName="w-30"
        />
      </div>
    </Card>
  );
}
