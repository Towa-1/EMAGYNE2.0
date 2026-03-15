import React from 'react';
import { Question } from '../types';

interface QuizNavigationProps {
  questions: Question[];
  results: Record<string, boolean> | null;
  answers: Record<string, string>;
  onSubmit: () => void;
  isSubmitted: boolean;
  currentIndex: number;
  onNavigate: (index: number) => void;
  flaggedQuestions: Record<number, boolean>;
}

export const QuizNavigation: React.FC<QuizNavigationProps> = ({
  questions,
  results,
  answers,
  onSubmit,
  isSubmitted,
  currentIndex,
  onNavigate,
  flaggedQuestions
}) => {
  return (
    <div className="bg-white rounded-[12px] border border-gray-300 p-4 sticky top-24 shadow-none">
      <h3 className="text-lg font-[600] text-[#212529] mb-4">Quiz navigation</h3>
      <div className="flex flex-wrap gap-2 mb-6">
        {questions.map((q, index) => {
          const qId = q.id || `q-${index}`;
          
          // A question is answered if any of its steps are answered
          const isAnswered = q.steps.some((step, sIdx) => {
            const stepId = step.id || `s-${sIdx}`;
            if (step.inputs) {
              return step.inputs.some((_, iIdx) => {
                const key = `${qId}_${stepId}_${iIdx}`;
                return answers[key] !== undefined && answers[key] !== '';
              });
            } else {
              const key = `${qId}_${stepId}`;
              return answers[key] !== undefined && answers[key] !== '';
            }
          });
          
          const isCurrent = index === currentIndex;
          let bgColor = 'bg-white';
          let borderColor = isCurrent ? 'border-blue-500 border-[3px]' : 'border-black border';
          let textColor = 'text-gray-700';
          let extraClass = '';

          if (isSubmitted && results) {
            // A question is correct if all its steps are correct
            const isAllCorrect = q.steps.every((step, sIdx) => {
              const stepId = step.id || `s-${sIdx}`;
              if (step.inputs) {
                return step.inputs.every((_, iIdx) => {
                  const key = `${qId}_${stepId}_${iIdx}`;
                  return results[key];
                });
              } else {
                const key = `${qId}_${stepId}`;
                return results[key];
              }
            });
            
            if (isAllCorrect) {
              bgColor = 'bg-green-100';
              borderColor = isCurrent ? 'border-green-600 border-[3px]' : 'border-green-500 border';
              textColor = 'text-green-800';
            } else {
              bgColor = 'bg-red-100';
              borderColor = isCurrent ? 'border-red-600 border-[3px]' : 'border-red-500 border';
              textColor = 'text-red-800';
            }
          } else {
            if (isAnswered) {
              extraClass = 'answered';
              if (!isCurrent) borderColor = 'border-black border';
            }
            if (flaggedQuestions[index]) {
              borderColor = isCurrent ? 'border-red-500 border-[3px]' : 'border-red-500 border-[2px]';
            }
          }

          return (
            <button
              key={qId}
              onClick={() => onNavigate(index)}
              className={`w-10 h-10 flex items-center justify-center font-medium ${bgColor} ${borderColor} ${textColor} transition-all hover:bg-gray-50 cursor-pointer ${extraClass}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
      {!isSubmitted && (
        <button
          onClick={onSubmit}
          className="w-full text-left text-blue-600 hover:underline text-sm font-medium mt-4"
        >
          Finish attempt ...
        </button>
      )}
    </div>
  );
};
