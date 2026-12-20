import React from "react";

type InputsProps = {
  textAlign?: "text-left" | "text-center" | "text-right";
  fontSize?: string;
  fontWeight?: string;
  width?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  type?: React.HTMLInputTypeAttribute;
  min?: string | number;
  step?: string | number;
  customStyle?: string;
  placeholder?: string;
  disabled?: boolean;
};

export default function Inputs({
  textAlign = "text-left",
  fontSize = "text-base",
  fontWeight = "font-normal",
  width = "w-full",
  value,
  label,
  onChange,
  type = "text",
  min,
  step,
  customStyle,
  placeholder,
  disabled = false,
}: InputsProps) {
  const inputsStyle = `shadow appearance-none rounded bg-slate-800/10 dark:bg-slate-100/10 py-2 px-3 text-gray-700 dark:text-slate-100 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-blue-500`
  const className = `${inputsStyle} ${fontSize} ${fontWeight} ${textAlign} ${width} ${customStyle}`;
  return (
    <div>
      {label && <label className={`block mb-1 ${fontSize} ${textAlign}`}>{label}</label>}
      <input
        type={type}
        placeholder={placeholder ? type === "number" ? "Enter value" : "Enter text" : ""}
        min={min}
        step={step}
        className={className}
        value={value}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}
