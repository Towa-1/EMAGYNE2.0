import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TimerBar } from './components/TimerBar';
import { QuizNavigation } from './components/QuizNavigation';
import { QuestionRenderer } from './components/QuestionRenderer';
import { MathText } from './components/MathText';
import { SetupExam } from './components/SetupExam';
import { QuizData } from './types';

export default function App() {
  const [isSetup, setIsSetup] = useState(true);
  const [isReadyToStart, setIsReadyToStart] = useState(false);
  const [entryTimerMinutes, setEntryTimerMinutes] = useState(60);
  const [jsonInput, setJsonInput] = useState('');
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [setupError, setSetupError] = useState<string | null>(null);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<number, boolean>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [results, setResults] = useState<Record<string, boolean> | null>(null);
  const [score, setScore] = useState(0);
  const [showTimesUp, setShowTimesUp] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeTaken, setTimeTaken] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (isSetup || isReadyToStart || isSubmitted || isPaused || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSetup, isReadyToStart, isSubmitted, isPaused, timeLeft]);

  useEffect(() => {
    if (!isSetup && !isReadyToStart && quizData) {
      // Small timeout to ensure DOM has updated before typesetting
      const timeoutId = setTimeout(() => {
        if ((window as any).MathJax && (window as any).MathJax.typesetPromise) {
          (window as any).MathJax.typesetPromise().catch((err: any) => console.log('MathJax typeset failed: ', err));
        }
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [currentQuestionIndex, quizData, isSetup, isReadyToStart, isSubmitted]);

  const handleStartExam = () => {
    setSetupError(null);
    try {
      const parsed = JSON.parse(jsonInput) as QuizData;
      if (!parsed.questions || !parsed.timeLimitMinutes) {
        setSetupError("Invalid JSON: Missing 'questions' or 'timeLimitMinutes'");
        return;
      }
      setQuizData(parsed);
      setEntryTimerMinutes(parsed.timeLimitMinutes || 60);
      setIsSetup(false);
      setIsReadyToStart(true);
      setIsPaused(false);
    } catch (e) {
      setSetupError("Invalid JSON format. Please check your input.");
    }
  };

  const handleAnswerChange = (stepId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [stepId]: value }));
  };

  const handleTimeUpdate = (newTimeInSeconds: number) => {
    setTimeLeft(newTimeInSeconds);
  };

  const handleNavigate = (index: number) => {
    setCurrentQuestionIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFlag = (index: number) => {
    setFlaggedQuestions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const gradeQuiz = (finalTimeLeft: number) => {
    if (!quizData) return;
    const newResults: Record<string, boolean> = {};
    let correctCount = 0;
    let totalInputs = 0;

    quizData.questions.forEach((q, qIndex) => {
      const qId = q.id || `q-${qIndex}`;
      q.steps.forEach((step, sIndex) => {
        const stepId = step.id || `s-${sIndex}`;
        
        const inputsToGrade = step.inputs || [{
          inputType: step.inputType!,
          correctAnswer: step.correctAnswer!,
          tolerance: step.tolerance,
          options: step.options
        }];

        inputsToGrade.forEach((inputDef, iIndex) => {
          totalInputs++;
          const key = step.inputs ? `${qId}_${stepId}_${iIndex}` : `${qId}_${stepId}`;
          const userAnswer = answers[key] || '';
          let isCorrect = false;

          if (inputDef.inputType === 'math') {
            const cleanUser = userAnswer.replace(/\s+/g, '');
            const cleanCorrect = (inputDef.correctAnswer || '').replace(/\s+/g, '');
            isCorrect = cleanUser === cleanCorrect;
          } else if (inputDef.inputType === 'numeric') {
            const userNum = parseFloat(userAnswer);
            const correctNum = parseFloat(inputDef.correctAnswer || '0');
            const tolerance = inputDef.tolerance || 0.01;
            if (!isNaN(userNum) && !isNaN(correctNum)) {
              isCorrect = Math.abs(userNum - correctNum) <= tolerance;
            }
          } else {
            isCorrect = userAnswer.trim() === (inputDef.correctAnswer || '').trim();
          }

          newResults[key] = isCorrect;
          if (isCorrect) correctCount++;
        });
      });
    });

    setResults(newResults);
    setScore(correctCount);
    // We can store totalInputs if needed, but we'll calculate it on the fly for the UI
    setTimeTaken(quizData.timeLimitMinutes * 60 - finalTimeLeft);
    setIsSubmitted(true);
  };

  const handleExpire = () => {
    if (isSubmitted) return;
    setShowTimesUp(true);
    gradeQuiz(0);
  };

  const handleSubmitClick = () => {
    setShowSubmitConfirm(true);
  };

  const gradeExam = () => {
    console.log("Grading started");
    setShowSubmitConfirm(false);
    gradeQuiz(timeLeft);
  };

  const handleExitClick = () => {
    setShowExitConfirm(true);
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    setIsSetup(true);
    setIsReadyToStart(false);
    setQuizData(null);
    setAnswers({});
    setFlaggedQuestions({});
    setIsSubmitted(false);
    setResults(null);
    setScore(0);
    setTimeTaken(0);
    setTimeLeft(0);
    setCurrentQuestionIndex(0);
    setIsPaused(false);
  };

  const formatTimeTaken = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m} mins ${s} secs`;
  };

  if (isSetup) {
    return (
      <div className="min-h-screen bg-[#f0f8f9] font-sans flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col">
          <SetupExam 
            jsonInput={jsonInput}
            setJsonInput={setJsonInput}
            handleStartExam={handleStartExam}
            setupError={setupError}
          />
        </main>
      </div>
    );
  }

  if (isReadyToStart) {
    return (
      <div className="min-h-screen bg-[#f0f8f9] font-sans flex flex-col">
        <Header />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12 flex flex-col items-center justify-center text-center">
          <div className="bg-white rounded-[8px] border border-[#dee2e6] p-10 max-w-2xl w-full shadow-sm">
            <div className="mb-8 text-left">
              <label className="block text-gray-800 font-[600] mb-2 text-lg">Set Timer (Minutes):</label>
              <input
                type="number"
                value={entryTimerMinutes}
                onChange={(e) => setEntryTimerMinutes(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-lg"
                min="1"
              />
            </div>
            
            <blockquote className="text-gray-600 border-l-4 border-blue-500 pl-4 mb-6 text-left text-lg">
              {quizData?.quote || '"There is no such thing as \'Brilla.\' There are only two types of people: those who work hard and those who don\'t. You either choose your destiny now, or you let the world choose for you. Stay hard." - Towa'}
            </blockquote>
            
            <p className="text-lg text-gray-700 mb-10 italic text-left leading-relaxed">
              {quizData?.motivation || '"The pressure of the 60-minute clock is where engineers are forged. Trust your derivations, watch your units, and stay focused."'}
            </p>
            
            <button
              onClick={() => {
                setTimeLeft(entryTimerMinutes * 60);
                setIsReadyToStart(false);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-xl transition-colors shadow-md w-full"
            >
              Attempt quiz now
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!quizData) return null;

  const currentQuestion = quizData.questions[currentQuestionIndex];
  const currentQuestionId = currentQuestion.id || `q-${currentQuestionIndex}`;
  const isLastQuestion = currentQuestionIndex === quizData.questions.length - 1;
  const totalSteps = quizData.questions.reduce((acc, q) => {
    return acc + q.steps.reduce((stepAcc, step) => stepAcc + (step.inputs ? step.inputs.length : 1), 0);
  }, 0);

  return (
    <div className="min-h-screen bg-[#f0f2f5] font-sans">
      <Header />
      
      {isSubmitted && (
        <div className="bg-white border-b border-gray-200 py-6 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-[600] text-gray-800 mb-6">Exam Summary</h2>
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-1">State</div>
                  <div className="text-lg font-semibold text-green-600">Finished</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-1">Time taken</div>
                  <div className="text-lg font-semibold text-gray-900">{formatTimeTaken(timeTaken)}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-1">Marks</div>
                  <div className="text-lg font-semibold text-gray-900">{score}.00 / {totalSteps}.00</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-1">Grade</div>
                  <div className="text-lg font-semibold text-blue-600">
                    {((score / totalSteps) * 10).toFixed(2)} out of 10.00 <span className="text-gray-500 text-sm ml-1">({((score / totalSteps) * 100).toFixed(0)}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TimerBar
          timeLeft={timeLeft}
          title={quizData.examTitle}
          isSubmitted={isSubmitted}
          onTimeUpdate={handleTimeUpdate}
          onExit={handleExitClick}
          isPaused={isPaused}
          onTogglePause={() => setIsPaused(!isPaused)}
        />
        <div className="relative">
          {isPaused && (
            <div className="absolute inset-0 z-50 flex items-center justify-center">
              <div className="bg-white/90 backdrop-blur-sm px-8 py-6 rounded-2xl shadow-xl border border-gray-200 text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Exam Paused</h2>
                <p className="text-gray-600 mb-6">Click the play button in the timer bar to resume.</p>
                <button
                  onClick={() => setIsPaused(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                >
                  Resume Exam
                </button>
              </div>
            </div>
          )}
          <div className={`flex flex-col lg:flex-row gap-6 transition-all duration-300 ${isPaused ? 'blur-md pointer-events-none select-none opacity-40' : ''}`}>
          
          {/* Left Column: Question Details */}
          <div className="lg:w-1/5 hidden lg:block">
            <div className="bg-white rounded-[12px] border border-gray-300 p-4 sticky top-24 shadow-none">
              <h2 className="text-lg font-[600] text-[#cc0000] mb-2">Question {currentQuestionIndex + 1}</h2>
              <div className="text-[15px] text-[#212529] mb-4 font-[600]">
                {isSubmitted ? 'Finished' : 'Not yet answered'}
              </div>
              <div 
                className="text-[15px] text-gray-600 flex items-center cursor-pointer hover:underline"
                onClick={() => toggleFlag(currentQuestionIndex)}
              >
                <span className={`mr-2 ${flaggedQuestions[currentQuestionIndex] ? 'text-red-500' : ''}`}>⚑</span> 
                {flaggedQuestions[currentQuestionIndex] ? 'Remove flag' : 'Flag question'}
              </div>
            </div>
          </div>

          {/* Center Column: Main Content */}
          <div className="lg:w-3/5 flex-1">
            <div className="bg-[#dcefed] rounded-[12px] border border-gray-300 p-6 md:p-8 shadow-none">
              {currentQuestion.preamble && (
                <div className="mb-6 text-[15px] leading-[1.6] text-[#212529]">
                  <MathText>{currentQuestion.preamble}</MathText>
                </div>
              )}

              {currentQuestion.preamble && (
                <hr className="border-t-[3px] border-black my-6" />
              )}

              <div className="space-y-8">
                {currentQuestion.steps.map((step, sIndex) => {
                  const stepId = step.id || `s-${sIndex}`;
                  return (
                    <QuestionRenderer
                      key={stepId}
                      step={step}
                      stepId={stepId}
                      questionId={currentQuestionId}
                      answers={answers}
                      onChange={handleAnswerChange}
                      isSubmitted={isSubmitted}
                      results={results || undefined}
                    />
                  );
                })}
              </div>

              <div className="mt-12 pt-6 flex justify-between items-center">
                <button
                  onClick={() => handleNavigate(Math.max(0, currentQuestionIndex - 1))}
                  disabled={currentQuestionIndex === 0}
                  className={`px-4 py-2 rounded-[6px] font-medium transition-colors ${
                    currentQuestionIndex === 0 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-[#e9ecef] hover:bg-[#dde0e3] text-[#212529] border border-[#ced4da]'
                  }`}
                >
                  Previous Question
                </button>
                
                <div className="flex space-x-4">
                  {(!isLastQuestion) && (
                    <button
                      onClick={() => handleNavigate(Math.min(quizData.questions.length - 1, currentQuestionIndex + 1))}
                      className="bg-[#495057] hover:bg-[#343a40] text-white px-4 py-2 rounded-[6px] font-medium transition-colors"
                    >
                      Next Question
                    </button>
                  )}
                  
                  {(!isSubmitted && isLastQuestion) && (
                    <button
                      id="finish-attempt-btn"
                      onClick={handleSubmitClick}
                      className="bg-[#495057] hover:bg-[#343a40] text-white px-6 py-2 rounded-[6px] font-medium transition-colors shadow-sm"
                    >
                      Finish attempt ...
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Quiz Navigation */}
          <div className="lg:w-1/5">
            <QuizNavigation
              questions={quizData.questions}
              results={results}
              answers={answers}
              onSubmit={handleSubmitClick}
              isSubmitted={isSubmitted}
              currentIndex={currentQuestionIndex}
              onNavigate={handleNavigate}
              flaggedQuestions={flaggedQuestions}
            />
            
            <div className="mt-6">
              <button
                onClick={handleExitClick}
                className="w-full bg-white border border-red-300 text-red-600 hover:bg-red-50 px-4 py-2 rounded-md font-medium transition-colors"
              >
                Exit / Back to Setup
              </button>
            </div>
          </div>
        </div>
        </div>
      </main>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-blue-600 text-white px-6 py-4">
              <h2 className="text-xl font-[600]">Submit Attempt</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-700 mb-6">Are you sure you want to submit your attempt? You will not be able to change your answers after submission.</p>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setShowSubmitConfirm(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={gradeExam}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-red-600 text-white px-6 py-4">
              <h2 className="text-xl font-[600]">Exit Exam</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-700 mb-6">Are you sure you want to exit? Your progress will be lost.</p>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmExit}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                >
                  Exit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Times Up Modal */}
      {showTimesUp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-red-600 text-white px-6 py-4 text-center">
              <h2 className="text-2xl font-[600] tracking-wider">TIMES UP!</h2>
            </div>
            <div className="p-6 text-center">
              <p className="text-gray-700 mb-6">Your attempt has been automatically submitted.</p>
              <button
                onClick={() => setShowTimesUp(false)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
              >
                View Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
