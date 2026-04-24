import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, className = "", id, ...props },
  ref,
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex w-full flex-col">
      {label ? (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        className={["input", error ? "has-error" : "", className].filter(Boolean).join(" ")}
        {...props}
      />
      {error ? (
        <span style={{ color: "var(--danger)", fontSize: "var(--t-xs)", marginTop: 6 }}>{error}</span>
      ) : null}
    </div>
  );
});

export default Input;
