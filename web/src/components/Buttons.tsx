import React from "react";

interface ButtonsProps {
  onClick: () => void;
  label: string | React.ReactNode;
  bgColor?: string;
  fontSize?: string;
}

export default function Buttons({ onClick, label, bgColor="bg-dark", fontSize = "text-base" }: ButtonsProps) {
  const buttonsClassName = `my-2 px-3 py-2 ${bgColor} font-semi-bold text-white ${fontSize} rounded-lg hover:${bgColor}/20 cursor-pointer transition-all duration-200 ease-in-out`;
  return (
    <button className={buttonsClassName} onClick={onClick}>
      {label}
    </button>
  );
}
