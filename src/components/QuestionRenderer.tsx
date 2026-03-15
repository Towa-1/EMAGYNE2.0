import React from 'react';
import { QuestionStep, StepInput } from '../types';
import { MathText } from './MathText';
import { Check, X } from 'lucide-react';

interface StepRendererProps {
  step: QuestionStep;
  stepId: string | number;
  questionId: string | number;
  answers: Record<string, string>;
  onChange: (key: string, value: string) => void;
  isSubmitted: boolean;
  results?: Record<string, boolean>;
}

export const QuestionRenderer: React.FC<StepRendererProps> = ({
  step,
  stepId,
  questionId,
  answers,
  onChange,
  isSubmitted,
  results
}) => {
  const renderInput = (inputDef: StepInput, index: number) => {
    const key = step.inputs ? `${questionId}_${stepId}_${index}` : `${questionId}_${stepId}`;
    const value = answers[key] || '';
    const isCorrect = results?.[key];

    const inputClass = `
      px-[12px] py-[6px] border rounded-[8px] focus:outline-none focus:ring-2 focus:ring-blue-500 inline-block mx-1
      ${isSubmitted ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
      ${isSubmitted && isCorrect ? 'border-green-500 ring-1 ring-green-500' : ''}
      ${isSubmitted && isCorrect === false ? 'border-red-500 ring-1 ring-red-500' : ''}
      ${!isSubmitted ? 'border-gray-400' : ''}
    `;

    const checkIcon = isSubmitted && (
      <span className="ml-1 inline-flex items-center align-middle">
        {isCorrect ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <X className="h-4 w-4 text-red-500" />
        )}
      </span>
    );

    switch (inputDef.inputType) {
      case 'math':
      case 'numeric':
        return (
          <span key={key} className="inline-block whitespace-nowrap">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(key, e.target.value)}
              disabled={isSubmitted}
              className={inputClass + " w-24 text-center"}
              placeholder={inputDef.inputType === 'numeric' ? '0.00' : ''}
            />
            {checkIcon}
          </span>
        );
      case 'dropdown':
        return (
          <span key={key} className="inline-block whitespace-nowrap">
            <select
              value={value}
              onChange={(e) => onChange(key, e.target.value)}
              disabled={isSubmitted}
              className={inputClass}
            >
              <option value="">Select...</option>
              {inputDef.options?.map((opt, optIndex) => (
                <option key={optIndex} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {checkIcon}
          </span>
        );
      case 'radio':
        return (
          <span key={key} className="inline-block ml-2">
            {inputDef.options?.map((opt, optIndex) => (
              <label key={optIndex} className="inline-flex items-center mr-4 cursor-pointer hover:bg-gray-50 rounded p-1">
                <input
                  type="radio"
                  name={key}
                  value={opt}
                  checked={value === opt}
                  onChange={(e) => onChange(key, e.target.value)}
                  disabled={isSubmitted}
                  className="text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <MathText inline className="text-gray-700">{opt}</MathText>
              </label>
            ))}
            {checkIcon}
          </span>
        );
      default:
        return (
          <span key={key} className="inline-block whitespace-nowrap">
            <input type="text" className={inputClass} value={value} onChange={e => onChange(key, e.target.value)} disabled={isSubmitted} />
            {checkIcon}
          </span>
        );
    }
  };

  const parts = step.text.split('[INPUT]');
  
  const inputsToRender = step.inputs || [{
    inputType: step.inputType!,
    correctAnswer: step.correctAnswer!,
    tolerance: step.tolerance,
    options: step.options
  }];

  return (
    <div className="step-container">
      <div className="inline text-[#212529] leading-[1.6] text-[15px]">
        {parts.map((part, index) => (
          <React.Fragment key={index}>
            {part && <MathText inline className="inline">{part}</MathText>}
            {index < parts.length - 1 && index < inputsToRender.length && (
              renderInput(inputsToRender[index], index)
            )}
            {/* Legacy support: if no [INPUT] tag is found, render the first input at the end */}
            {parts.length === 1 && index === 0 && inputsToRender.length === 1 && inputsToRender[0].inputType !== 'radio' && (
              renderInput(inputsToRender[0], 0)
            )}
          </React.Fragment>
        ))}
      </div>
      
      {/* Render radio inputs below the text if there's only one input and it's a radio (legacy support) */}
      {parts.length === 1 && inputsToRender.length === 1 && inputsToRender[0].inputType === 'radio' && (
        <div className="mt-2">
          {renderInput(inputsToRender[0], 0)}
        </div>
      )}
      
      {isSubmitted && (
        <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-3 rounded border border-gray-200">
          <div className="font-medium mb-1">Correct Answer(s):</div>
          <ul className="list-disc pl-5">
            {inputsToRender.map((inputDef, idx) => (
              <li key={idx}>
                {inputsToRender.length > 1 && <span className="mr-2">Input {idx + 1}:</span>}
                <span className="font-mono font-medium">{inputDef.correctAnswer || 'Not provided'}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {isSubmitted && step.explanation && (
        <div className="mt-3 text-[15px] text-[#212529] bg-gray-100 p-4 rounded border border-gray-300">
          <h4 className="font-[600] mb-1">Explanation:</h4>
          <MathText>{step.explanation}</MathText>
        </div>
      )}
    </div>
  );
};
