/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  isTextArea?: boolean;
  rows?: number;
  leftIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement & HTMLTextAreaElement, InputProps>(
  ({ className, label, error, helperText, isTextArea = false, rows = 3, leftIcon, type = 'text', ...props }, ref) => {
    const inputStyles = cn(
      'block w-full rounded-lg border text-sm transition-shadow focus:outline-none focus:ring-2 disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-slate-900',
      leftIcon ? 'pl-10' : 'px-3',
      isTextArea ? 'py-2 resize-none' : 'h-10',
      error
        ? 'border-red-500 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-500 dark:text-red-400 dark:focus:ring-red-900/50'
        : 'border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-blue-100 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-500 dark:bg-slate-950 dark:focus:border-blue-500 dark:focus:ring-blue-900/50'
    );

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
              {leftIcon}
            </div>
          )}
          {isTextArea ? (
            <textarea
              ref={ref as any}
              rows={rows}
              className={inputStyles}
              {...props as any}
            />
          ) : (
            <input
              ref={ref as any}
              type={type}
              className={inputStyles}
              {...props as any}
            />
          )}
        </div>
        {error ? (
          <p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
