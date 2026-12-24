import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { cn } from '../utils/cn';

interface BaseFieldProps {
  label?: string;
  error?: string;
  hint?: string;
}

export interface FormInputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    BaseFieldProps {}

export function FormInput({
  label,
  error,
  hint,
  className,
  id,
  ...props
}: FormInputProps) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-pw-teal"
        >
          {label}
          {props.required ? <span className="ml-0.5 text-rose-500">*</span> : null}
        </label>
      ) : null}
      <input
        id={inputId}
        className={cn(
          'h-10 w-full rounded-xl border border-pw-border bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-pw-cyan focus:outline-none focus:ring-2 focus:ring-pw-cyan/15 disabled:bg-slate-50 disabled:text-slate-400',
          error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-200',
          className,
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export interface FormTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    BaseFieldProps {}

export function FormTextarea({
  label,
  error,
  hint,
  className,
  id,
  ...props
}: FormTextareaProps) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-pw-teal"
        >
          {label}
          {props.required ? <span className="ml-0.5 text-rose-500">*</span> : null}
        </label>
      ) : null}
      <textarea
        id={inputId}
        className={cn(
          'min-h-[96px] w-full rounded-xl border border-pw-border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-pw-cyan focus:outline-none focus:ring-2 focus:ring-pw-cyan/15',
          error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-200',
          className,
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export interface FormSelectProps
  extends SelectHTMLAttributes<HTMLSelectElement>,
    BaseFieldProps {}

export function FormSelect({
  label,
  error,
  hint,
  className,
  id,
  children,
  ...props
}: FormSelectProps) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-pw-teal"
        >
          {label}
          {props.required ? <span className="ml-0.5 text-rose-500">*</span> : null}
        </label>
      ) : null}
      <select
        id={inputId}
        className={cn(
          'h-10 w-full rounded-xl border border-pw-border bg-white px-3.5 text-sm text-slate-800 transition-colors focus:border-pw-cyan focus:outline-none focus:ring-2 focus:ring-pw-cyan/15',
          error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-200',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
