import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string | undefined;
  helperText?: string | undefined;
  error?: string | undefined;
  leftIcon?: React.ReactNode | undefined;
  rightIcon?: React.ReactNode | undefined;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      helperText,
      error,
      leftIcon,
      rightIcon,
      id,
      type = "text",
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const hasMessage = Boolean(error || helperText);

    return (
      <div className="w-full space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-[#172033]"
          >
            {label}
          </label>
        ) : null}
        <div className="relative flex items-center">
          {leftIcon ? (
            <span
              className="pointer-events-none absolute left-3.5 flex items-center text-[#64748B]"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          ) : null}
          <input
            id={inputId}
            ref={ref}
            type={type}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={hasMessage ? messageId : undefined}
            className={cn(
              "flex h-[42px] w-full rounded-lg border bg-white px-3.5 text-sm text-[#172033] shadow-ec-xs transition-colors placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-[#94A3B8]",
              error
                ? "border-[#DC2626] focus-visible:ring-[#DC2626]"
                : "border-slate-300 focus-visible:border-navy focus-visible:ring-navy",
              leftIcon ? "pl-10" : undefined,
              rightIcon ? "pr-10" : undefined,
              className,
            )}
            {...props}
          />
          {rightIcon ? (
            <span className="absolute right-3 flex items-center text-[#64748B]">
              {rightIcon}
            </span>
          ) : null}
        </div>
        {error ? (
          <p id={messageId} className="text-xs font-medium text-[#DC2626]">
            {error}
          </p>
        ) : helperText ? (
          <p id={messageId} className="text-xs text-[#64748B]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";
