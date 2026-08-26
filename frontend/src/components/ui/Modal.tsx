"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAX: Record<NonNullable<ModalProps["size"]>, number> = {
  sm: 420,
  md: 560,
  lg: 760,
};

export default function Modal({ open, onClose, title, children, size = "md" }: ModalProps) {
  const { m } = useTranslations();
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      style={{ background: "oklch(0 0 0 / 0.6)", backdropFilter: "blur(8px)" }}
    >
      <div
        className="card relative w-full"
        style={{
          maxWidth: SIZE_MAX[size],
          boxShadow: "var(--shadow-3)",
        }}
      >
        {title ? (
          <div
            className="flex items-center justify-between"
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid var(--line)",
            }}
          >
            <h2 id="modal-title" className="t-display" style={{ fontSize: 18, margin: 0 }}>
              {title}
            </h2>
            <button
              onClick={onClose}
              className="btn btn-ghost btn-sm"
              style={{ padding: "0 8px", height: 32 }}
              aria-label={m.common.close}
            >
              <Icon.close size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={onClose}
            className="btn btn-ghost btn-sm"
            style={{ position: "absolute", top: 12, right: 12, padding: "0 8px", height: 32, zIndex: 10 }}
            aria-label={m.common.close}
          >
            <Icon.close size={16} />
          </button>
        )}

        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}
