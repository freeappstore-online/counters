import React, { useEffect, useState } from "react";
import Buttons from "./Buttons";

type TimerWidgetProps = {
  initialName?: string;
};

export default function TimerWidget({ initialName = "Game Clock" }: TimerWidgetProps) {
  const [time, setTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [name, setName] = useState<string>(initialName);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timer = setInterval(() => {
      setTime((prevTime) => prevTime + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning]);

  const toggleClock = () => {
    setIsRunning(!isRunning);
  };

  const resetClock = () => {
    setIsRunning(false);
    setTime(0);
  };
  return (
    <>
      <div className="flex flex-col items-center justify-center">
        <input
          className="text-xl md:text-2xl font-bold w-40 text-slate-200 bg-slate-100/10 rounded-lg px-3 py-2 focus:outline-none focus:ring-2"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="flex items-center justify-center m-4 w-60 h-20 text-4xl text-center font-semibold border border-2 rounded-lg">
          <p>{new Date(time * 1000).toISOString().substr(11, 8)}</p>
        </div>
        <div className="flex gap-4">
          <Buttons
            customClassName="w-24"
            bgColor={`${isRunning ? "bg-red-500" : "bg-green-500"}`}
            onClick={toggleClock}
            label={isRunning ? "Stop" : "Start"}
          />
          <Buttons
            customClassName="w-24"
            bgColor="bg-blue-500"
            color="text-white"
            fontSize="text-base"
            onClick={resetClock}
            label="Reset"
          />
        </div>
      </div>
    </>
  );
}
