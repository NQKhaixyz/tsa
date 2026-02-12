'use client';

import { MathRenderer } from './MathRenderer';
import type { Question } from '@/types/exam';

interface QuestionDisplayProps {
  question: Question;
  questionNumber: number;
  totalQuestions?: number;
}

export function QuestionDisplay({ question, questionNumber, totalQuestions }: QuestionDisplayProps) {
  return (
    <div className="space-y-4">
      {/* Question header */}
      <div className="flex items-center gap-3">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 flex-shrink-0">
          {questionNumber}
        </span>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-700">
            Câu {questionNumber}
            {totalQuestions && (
              <span className="text-gray-400 font-normal"> / {totalQuestions}</span>
            )}
          </span>
          {question.type && (
            <span className="text-xs text-gray-400 capitalize">{question.type}</span>
          )}
        </div>
      </div>

      {/* Question content with LaTeX */}
      <div className="text-base leading-relaxed text-gray-800 pl-1">
        <MathRenderer text={question.content} />
      </div>

      {/* Image attachment */}
      {question.imageUrl && (
        <div className="mt-4 flex justify-center">
          <img
            src={question.imageUrl}
            alt={`Hình minh hoạ câu ${questionNumber}`}
            className="max-w-full max-h-96 rounded-lg border border-gray-200 shadow-sm object-contain"
            loading="lazy"
          />
        </div>
      )}
    </div>
  );
}
