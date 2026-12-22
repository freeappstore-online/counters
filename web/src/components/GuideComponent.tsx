import { useState, type ReactNode } from "react";
import { CircleQuestionMark } from "lucide-react";
import { Modal } from "@freeappstore/sdk/ui";
import Buttons from "./Buttons";

type GuideComponentProps = {
  title: string;
  children: ReactNode;
};

/** A reusable help button and dialog for feature instructions. */
export default function GuideComponent({
  title,
  children,
}: GuideComponentProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const closeGuide = () => setIsModalOpen(false);

  return (
    <>
      <Buttons
        label={<CircleQuestionMark size={20} aria-hidden="true" />}
        onClick={() => setIsModalOpen(true)}
        variable="secondary"
      />
      <Modal
        open={isModalOpen}
        onClose={closeGuide}
        title={`How to use ${title}`}
      >
        <div className="max-h-[70vh] overflow-y-auto pr-1 whitespace-pre-line leading-relaxed text-slate-800 dark:text-slate-200">
          {children}
        </div>
      </Modal>
    </>
  );
}
