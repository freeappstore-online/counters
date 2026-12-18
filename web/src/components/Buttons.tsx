import React from "react";

interface ButtonsProps {
  onClick: () => void;
  label: string | React.ReactNode;
  variable?: keyof typeof buttonsVariableMap;
  fontSize?: string;
  color?: string;
  customClassName?: string;
  disabled?: boolean;
  title?: string;
  ariaPressed?: boolean;
  ariaLabel?: string;
}

const buttonsVariableMap = {
  primary:
    "bg-slate-900 enabled:hover:bg-slate-800 dark:bg-slate-100 enabled:dark:hover:bg-slate-200 text-white dark:text-slate-900",
  secondary:
    "bg-slate-100 enabled:hover:bg-slate-200 dark:bg-slate-800 enabled:dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100",
  success:
    "bg-emerald-600 enabled:hover:bg-emerald-700 dark:bg-emerald-500 enabled:dark:hover:bg-emerald-400 text-white dark:text-slate-950",
  warning:
    "bg-amber-400 enabled:hover:bg-amber-500 dark:bg-amber-400 enabled:dark:hover:bg-amber-300 text-slate-950",
  error:
    "bg-rose-600 enabled:hover:bg-rose-700 dark:bg-rose-500 enabled:dark:hover:bg-rose-400 text-white",
  transparent:
    "bg-transparent enabled:hover:bg-slate-600/90 enabled:dark:hover:bg-slate-100/90 dark:text-white enabled:dark:hover:text-black",
};

export default function Buttons({
  title,
  onClick,
  label,
  variable = "primary",
  fontSize = "text-base",
  customClassName,
  disabled = false,
  ariaPressed,
  ariaLabel,
  ...rest
}: ButtonsProps) {
  const buttonsClassName = `px-4 py-2 ${buttonsVariableMap[variable]} font-semi-bold ${fontSize} rounded-lg cursor-pointer select-none transition-all duration-200 ease-in-out disabled:cursor-not-allowed disabled:opacity-50 ${customClassName ?? ""}`;
  return (
    <button
      className={buttonsClassName}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-pressed={ariaPressed}
      aria-label={ariaLabel}
      {...rest}
    >
      {label}
    </button>
  );
}
