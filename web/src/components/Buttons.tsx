import React from "react";

interface ButtonsProps {
  onClick: () => void;
  label: string | React.ReactNode;
  bgColor?: string;
  fontSize?: string;
  color?: string;
  customClassName?: string;
  disabled?: boolean;
}

export default function Buttons({ onClick, label, bgColor="bg-transparent", fontSize = "text-base", color = "text-white", customClassName, disabled = false }: ButtonsProps) {
  const buttonsClassName = `px-3 py-2 ${bgColor} font-semi-bold ${color} ${fontSize} rounded-lg hover:${bgColor}/30 cursor-pointer select-none transition-all duration-200 ease-in-out disabled:cursor-not-allowed disabled:opacity-50 ${customClassName ?? ""}`;
  return (
    <button className={buttonsClassName} onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}
