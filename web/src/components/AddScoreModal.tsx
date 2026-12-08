import { Modal } from "@freeappstore/sdk/ui";
import React from "react";
import Buttons from "./Buttons";

export default function AddScoreModal({open, onClose}: {open: boolean, onClose: () => void}) {
  const scoreOptions = [1, 2, 5, 10];

  return (
    <>
      <Modal open={open} onClose={onClose} title="Score Selection">
        <div className="flex flex-col gap-4">
          {scoreOptions.map((score) => (
            <Buttons
              key={score}
              onClick={() => {}}
              label={score}
              bgColor="bg-green-600"
            />
          ))}
        </div>
      </Modal>
    </>
  );
}
