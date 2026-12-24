import { Modal } from "@freeappstore/sdk/ui";
import React, { useEffect, useState } from "react";
import Buttons from "./Buttons";
import Inputs from "./Inputs";
import type { Sport } from "../constant/GameScorePresets";
import { GAME_SCORE_PRESET } from "../constant/GameScorePresets";

type AddScoreModalProps = {
  open: boolean;
  onClose: () => void;
  onSelect: (value: number) => void;
  direction: "add" | "subtract";
  sport: Sport;
};

export default function AddScoreModal({ open, onClose, onSelect, direction, sport }: AddScoreModalProps) {
  const scoreOptions = GAME_SCORE_PRESET[sport];
  const [customValue, setCustomValue] = useState("");

  useEffect(() => {
    if (open) setCustomValue("");
  }, [open]);

  const submitCustomValue = () => {
    if (!customValue.trim()) return;
    const value = Number(customValue);
    if (!Number.isSafeInteger(value) || value <= 0) return;
    onSelect(value);
    onClose();
  };

  return (
    <>
      <Modal open={open} onClose={onClose} title={`Select amount to ${direction}`}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {scoreOptions.map((score) => (
            <Buttons
              key={score}
              onClick={() => { onSelect(score); onClose(); }}
              label={`${direction === "add" ? "+" : "-"}${score}`}
              variable={`${direction === "add" ? "success" : "error"}`}
              fontSize="text-2xl"
            />
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-3">
          <Inputs
            label="Custom amount"
            type="number"
            min="1"
            step="1"
            value={customValue}
            onChange={(event) => setCustomValue(event.target.value)}
          />
          <Buttons
            onClick={submitCustomValue}
            label={`${direction === "add" ? "Add" : "Subtract"} amount`}
            variable="primary"
            disabled={!customValue.trim() || !Number.isSafeInteger(Number(customValue)) || Number(customValue) <= 0}
          />
        </div>
      </Modal>
    </>
  );
}
