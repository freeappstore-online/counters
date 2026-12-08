import React, { useEffect, useState } from "react";
import Buttons from "./Buttons";
import { Trash } from "lucide-react";
import Inputs from "./Inputs";

type TimerWidgetProps = {
  initialName?: string;
  removeClock?: () => void;
  disabled?: boolean;
};

export default function TimerWidget({
  initialName = "Game Clock",
  removeClock,
  disabled,
}: TimerWidgetProps) {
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
      <div className="rounded-xl border border-slate-700 p-4">
        <div className="flex flex-col items-center justify-center relative">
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
          <div className="flex items-center justify-center m-4 w-60 h-20 text-4xl text-center font-semibold border border-2 rounded-lg">
            <p>{new Date(time * 1000).toISOString().substr(11, 8)}</p>
          </div>
          <div className="flex gap-4">
            <Buttons
              customClassName="w-24"
              bgColor={`${isRunning ? "bg-red-500" : "bg-green-600"}`}
              onClick={toggleClock}
              label={isRunning ? "Stop" : "Start"}
            />
            <Buttons
              customClassName="w-24"
              bgColor="bg-transparent"
              color="text-white"
              fontSize="text-base"
              onClick={resetClock}
              label="Reset"
            />
          </div>
        </div>
      </div>
    </>
  );
}
