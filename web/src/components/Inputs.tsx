import React from "react";

type InputsProps = {
  textAlign?: "text-left" | "text-center" | "text-right";
  fontSize?: string;
  fontWeight?: string;
  fontColor?: string;
  width?: string;
  backgroundColor?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  label?: string;
};

export default function Inputs({
  textAlign = "text-left",
  fontSize = "text-base",
  fontWeight = "font-normal",
  fontColor = "text-white",
  width = "w-full",
  backgroundColor = "bg-slate-100/10",
  value,
  label,
  onChange,
}: InputsProps) {
  const className = `px-4 py-2 ${fontSize} ${fontWeight} ${fontColor} ${textAlign} ${width} ${backgroundColor} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`;
  return (
    <div>
      {label && <label className="block mb-1">{label}</label>}
      <input
        type="text"
        placeholder="Enter text"
        className={className}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}
