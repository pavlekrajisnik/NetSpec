import { cn } from "@/utils";
import { useId, type ComponentProps } from "react";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  /** Poruka greške ispod polja (iz zod-a ili sa servera). */
  error?: string;
  /** Sitan tekst ispod polja, npr. objašnjenje. */
  hint?: string;
  required?: boolean;
};

/** Jedno polje forme u dizajnu prodavnice: naslov, polje, greška. */
export function TextField({
  label,
  error,
  hint,
  required,
  className,
  id,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={inputId}
        className="text-[13px] font-semibold tracking-[0.03em] text-shop-body"
      >
        {label}
        {required && <span className="text-persimmon"> *</span>}
      </label>

      <input
        {...inputProps}
        id={inputId}
        aria-invalid={error ? "true" : undefined}
        className={cn(
          "h-12 w-full rounded-xl border bg-snow px-4 text-base tracking-[0.02em] text-shop-ink transition-colors",
          "placeholder:text-shop-mute focus:ring-2 focus:ring-biscay-800/30 focus:outline-none",
          "disabled:cursor-not-allowed disabled:bg-shop-card disabled:text-shop-body",
          error
            ? "border-persimmon"
            : "border-shop-line focus:border-biscay-800",
        )}
      />

      {error ? (
        <p role="alert" className="text-[13px] leading-5 text-persimmon">
          {error}
        </p>
      ) : (
        hint && <p className="text-[13px] leading-5 text-shop-mute">{hint}</p>
      )}
    </div>
  );
}
