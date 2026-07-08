/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { cn } from '../../lib/utils';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  fullPage?: boolean;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className, fullPage = false }) => {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
    xl: 'h-16 w-16 border-4',
  };

  const spinner = (
    <div
      className={cn(
        'animate-spin rounded-full border-t-blue-500 border-r-transparent border-b-slate-200 border-l-slate-200 dark:border-b-slate-800 dark:border-l-slate-800',
        sizes[size],
        className
      )}
    />
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 z-50 space-y-4">
        {spinner}
        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 animate-pulse uppercase tracking-widest">
          Sourcing network connecting...
        </p>
      </div>
    );
  }

  return spinner;
};
