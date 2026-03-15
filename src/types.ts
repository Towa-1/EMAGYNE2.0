export type InputType = 'math' | 'numeric' | 'dropdown' | 'radio' | 'text';

export interface StepInput {
  inputType: InputType;
  options?: string[]; // For dropdown/radio
  correctAnswer: string; // The exact string of the correct option
  tolerance?: number; // For numeric inputs
}

export interface QuestionStep {
  id: string | number;
  text: string; // The text containing [INPUT]
  inputs?: StepInput[]; // Support for multiple inputs
  // Legacy fields for single input
  inputType?: InputType;
  options?: string[]; // For dropdown/radio
  correctAnswer?: string; // The exact string of the correct option
  tolerance?: number; // For numeric inputs
  explanation?: string; // Post-exam review explanation
}

export interface Question {
  id: string | number;
  preamble?: string; // Can contain LaTeX
  steps: QuestionStep[];
}

export interface QuizData {
  examTitle: string;
  timeLimitMinutes: number;
  quote?: string;
  motivation?: string;
  questions: Question[];
}
