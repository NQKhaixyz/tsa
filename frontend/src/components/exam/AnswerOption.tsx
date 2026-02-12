'use client';

import { MathRenderer } from './MathRenderer';
import { cn } from '@/lib/utils';

interface AnswerOptionProps {
  label: string;
  text: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  /** Review mode: 'correct' = green, 'incorrect' = red, 'default' = normal */
  state?: 'correct' | 'incorrect' | 'default';
}

export function AnswerOption({
  label,
  text,
  selected,
  onClick,
  disabled = false,
  state = 'default',
}: AnswerOptionProps) {
  const borderStyles = () => {
    if (state === 'correct') return 'border-green-500 bg-green-50 shadow-green-100';
    if (state === 'incorrect') return 'border-red-500 bg-red-50 shadow-red-100';
    if (selected) return 'border-indigo-500 bg-indigo-50 shadow-indigo-100';
    return 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50';
  };

  const labelStyles = () => {
    if (state === 'correct') return 'bg-green-600 text-white';
    if (state === 'incorrect') return 'bg-red-600 text-white';
    if (selected) return 'bg-indigo-600 text-white';
    return 'bg-gray-100 text-gray-600 group-hover:bg-indigo-100 group-hover:text-indigo-700';
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'group flex w-full items-start gap-3 rounded-xl border-2 p-4 text-left transition-all duration-150 shadow-sm',
        borderStyles(),
        disabled && state === 'default' ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
      )}
    >
      {/* Label badge */}
      <span
        className={cn(
          'inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors',
          labelStyles(),
        )}
      >
        {label}
      </span>

      {/* Answer text with math support */}
      <span className="flex-1 pt-0.5 text-sm text-gray-800 leading-relaxed">
        <MathRenderer text={text} />
      </span>

      {/* Status icons for review mode */}
      {state === 'correct' && (
        <svg className="h-5 w-5 flex-shrink-0 text-green-600 mt-1" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
      )}
      {state === 'incorrect' && (
        <svg className="h-5 w-5 flex-shrink-0 text-red-600 mt-1" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </button>
  );
}
