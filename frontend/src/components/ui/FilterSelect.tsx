"use client";

import { useState, useRef, useEffect } from "react";
import Icon from "./Icon";

export interface FilterSelectOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterSelectOption[];
  size?: "sm" | "md";
}

export default function FilterSelect({ label, value, onChange, options, size = "md" }: FilterSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);
  const isActive = value !== "" && value !== options[0]?.value;

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const height = size === "sm" ? 34 : 40;
  const fontSize = size === "sm" ? "var(--t-sm)" : "var(--t-md)";

  return (
    <div ref={rootRef} className="relative w-full">
      {label ? <label className="field-label">{label}</label> : null}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        style={{
          width: "100%",
          height,
          padding: "0 14px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          background: "var(--bg-1)",
          border: `1px solid ${isActive ? "var(--brand-magenta-border)" : "var(--line)"}`,
          borderRadius: "var(--r-3)",
          color: "var(--fg-0)",
          fontSize,
          fontFamily: "var(--font-sans)",
          cursor: "pointer",
          transition: "border-color var(--dur-2) var(--ease)",
        }}
      >
        <span style={{ fontWeight: isActive ? 600 : 400 }}>{selected?.label}</span>
        <Icon.chevronDown size={14} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
      </button>

      {open ? (
        <ul
          role="listbox"
          style={{
            position: "absolute",
            zIndex: 50,
            left: 0,
            right: 0,
            marginTop: 4,
            background: "var(--bg-2)",
            border: "1px solid var(--line-strong)",
            borderRadius: "var(--r-3)",
            padding: 4,
            boxShadow: "var(--shadow-2)",
            maxHeight: 260,
            overflowY: "auto",
            listStyle: "none",
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: size === "sm" ? "6px 10px" : "8px 12px",
                    fontSize,
                    fontFamily: "var(--font-sans)",
                    color: isSelected ? "var(--fg-0)" : "var(--fg-1)",
                    fontWeight: isSelected ? 600 : 400,
                    background: isSelected ? "var(--bg-3)" : "transparent",
                    border: 0,
                    borderRadius: "var(--r-2)",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.background = "var(--bg-3)";
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.background = "transparent";
                  }}
                >
                  {opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
