import React, { useEffect, useState } from "react";
import Buttons from "./Buttons";

export default function TimerWidget() {
  const [time, setTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);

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
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-4xl font-bold mb-4">Game Clock</div>
        <p className="text-lg text-gray-600 mb-8">
          Start, stop, and reset the game clock!
        </p>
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
