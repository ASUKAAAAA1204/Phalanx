"use client";

import { areaClass, boxClass, helperTextClass, labelClass } from "./ui";

interface TextAreaCardProps {
  error?: string;
  helperText?: string;
  id: string;
  label: string;
  mono?: boolean;
  value: string;
  onChange: (value: string) => void;
}

export function TextAreaCard({
  error,
  helperText,
  id,
  label,
  mono,
  value,
  onChange
}: TextAreaCardProps) {
  return (
    <div className={boxClass}>
      <label className={labelClass} htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className={`${areaClass} ${mono ? "font-mono" : ""}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <p className="mt-2 text-xs leading-5 text-rose-300">{error}</p>
      ) : helperText ? (
        <p className={helperTextClass}>{helperText}</p>
      ) : null}
    </div>
  );
}
