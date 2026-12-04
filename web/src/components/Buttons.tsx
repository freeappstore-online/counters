import React from "react";

interface ButtonsProps {
  onClick: () => void;
  label: string | React.ReactNode;
  bgColor?: string;
  fontSize?: string;
  color?: string;
  customClassName?: string;
}

export default function Buttons({ onClick, label, bgColor="bg-transparent", fontSize = "text-base", color = "text-white", customClassName }: ButtonsProps) {
  const buttonsClassName = `my-2 px-3 py-2 ${bgColor} font-semi-bold ${color} ${fontSize} rounded-lg hover:${bgColor}/20 cursor-pointer transition-all duration-200 ease-in-out ${customClassName}`;
  return (
    <button className={buttonsClassName} onClick={onClick}>
      {label}
    </button>
  );
}
