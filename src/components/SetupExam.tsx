import React, { useState, useRef, useEffect } from 'react';
import { Download } from 'lucide-react';

interface SetupExamProps {
  jsonInput: string;
  setJsonInput: (value: string) => void;
  handleStartExam: () => void;
  setupError: string | null;
}

interface EquationEntry {
  equation: string;
  method: string;
}

export const SetupExam: React.FC<SetupExamProps> = ({
  jsonInput,
  setJsonInput,
  handleStartExam,
  setupError,
}) => {
  const [copied, setCopied] = useState(false);
  const [equations, setEquations] = useState<EquationEntry[]>([{ equation: '', method: '' }]);
  const section2Ref = useRef<HTMLDivElement>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      setDeferredPrompt(null);
    } else {
      // Fallback for browsers that don't support the event (Safari/iOS) or if we are in an iframe
      setShowInstallModal(true);
    }
  };

  const masterPrompt = `System Role: You are a strict JSON Data Compiler and a rigorous University Engineering Lecturer. I will provide specific differential equations and the analytical methods I want to be tested on. You MUST NOT invent or generate your own equations. Your only job is to generate a highly dense, 18-step derivation for the EXACT equations I provide, using the methods I request. Output the results ONLY as a single valid JSON object inside a markdown code block.

RULE 1: NO ARITHMETIC PADDING (CRITICAL RIGOR)
You are generating a university-level engineering drill. You MUST NOT ask the user to perform basic arithmetic. Every single step must test differential logic, calculus, matrix algebra, integrating factors, Wronskians, limits, or algebraic setups for integration constants. 

RULE 2: THE UNIVERSAL 18-STEP FRAMEWORK
You must generate exactly 18 steps per equation. You must dynamically adapt the mathematical narrative to fit the user's provided equation and requested method.
* Section A (Setup, 5 Steps): Classify the equation. Identify forcing functions and select the optimal analytical method. Set up the foundational matrices or formulas.
* Section B (The Core Grind, 8 Steps): Execute the heavy mathematical lifting. Find eigenvalues, eigenvectors, characteristic roots, or integrating factors. Expose every intermediate calculus step.
* Section C (Synthesis & IVP, 5 Steps): Assemble the general solution. Apply initial conditions to solve for all integration constants algebraically. Conclude with a rigorous evaluation of the final system state.

RULE 3: STRICT INPUT TYPE QUOTAS
You must ensure a uniform distribution of interactive inputs for EVERY equation. Each 18-step sequence MUST contain exactly:
* 4 dropdown inputs (Provide exactly 4 distinct items in the options array).
* 4 radio inputs (Provide exactly 4 distinct items in the options array).
* 5 math_text inputs (Leave options empty []).
* 5 numeric inputs (Leave options empty []).
Spread these evenly. Do not cluster the multiple-choice questions in Section A.

RULE 4: FORCED MID-SENTENCE PLACEMENT
You are heavily penalized for trailing inputs. You MUST NOT put the [INPUT] tag at the very end of every sentence. For at least 10 out of the 18 steps, the [INPUT] tag MUST be placed perfectly in the middle of the sentence, followed by at least 5 to 8 words of meaningful context. 

RULE 5: PREAMBLE ISOLATION & ZERO-MERGING (CRITICAL)
You must treat every individual equation provided by the user as a separate entity. 
* ZERO-MERGING: Never combine multiple equations into a single "preamble" or "question" object. 
* ONE-TO-ONE MAPPING: For every N equations provided, you must generate exactly N objects in the "questions" array, each with its own independent 18-step derivation.
* ISOLATION: The preamble for "id": 1 must only contain Equation 1. The preamble for "id": 2 must only contain Equation 2.

RULE 6: STRICT HTML TYPOGRAPHY
You must perfectly apply the formatting and HTML styling below to prevent UI glitches in the simulator.
* Global Style: Inject this exactly at the beginning of every single preamble: <style> select, input, option, label { font-size: 18px !important; padding: 5px !important; font-family: 'Segoe UI', Arial, sans-serif !important; } </style>
* The Headers: Step 1, Step 6, and Step 14 MUST start with this exact header string, changing only the letter (A, B, or C): <div style="text-align: center; font-size: 24px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; border-bottom: 3px solid black; margin-top: 30px; margin-bottom: 20px; padding-bottom: 5px;">Section A</div>
* Text Wrappers: Wrap the text surrounding the [INPUT] box in identical span tags: <span style="font-size: 18px; font-weight: 500;"> and </span>.
* Bolding & LaTeX: Wrap every standalone mathematical variable in <strong> tags. Use double backslashes for all LaTeX.

THE JSON STRUCTURE TO FOLLOW:

{
  "examTitle": "Comprehensive Differential Equations Drill",
  "introTitle": "Attempt 1",
  "motivation": "Trust your derivations, watch your units, and stay focused.",
  "quote": "\\"There is no such thing as 'Brilla.' There are only two types of people: those who work hard and those who don't. You either choose your destiny now, or you let the world choose for you. Stay hard.\\" - Towa",
  "timeLimitMinutes": 60,
  "questions": [
    {
      "id": 1,
      "preamble": "<style> select, input, option, label { font-size: 18px !important; padding: 5px !important; font-family: 'Segoe UI', Arial, sans-serif !important; } </style><div style=\\"font-family: 'Segoe UI', Arial, sans-serif; font-size: 20px; font-weight: bold; margin-bottom: 20px;\\">A system is governed by: $$[EQUATION HERE]$$ where:<ul><li><strong>$y(0)=...$</strong> = Initial state</li></ul>Evaluate the system.</div>",
      "steps": [
        {
          "id": 1,
          "text": "<div style=\\"text-align: center; font-size: 24px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; border-bottom: 3px solid black; margin-top: 30px; margin-bottom: 20px; padding-bottom: 5px;\\">Section A</div><span style=\\"font-size: 18px; font-weight: 500;\\">First part of the sentence </span>[INPUT]<span style=\\"font-size: 18px; font-weight: 500;\\"> second part of the sentence with at least five words.</span>",
          "inputType": "dropdown",
          "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
          "correctAnswer": "Option 1",
          "explanation": "..."
        }
      ]
    }
  ]
}

*** USER DIRECTIVE START ***
Please generate the 18-step JSON derivations for the EXACT equations and methods I have listed below. Do not invent any new equations. Do not merge multiple equations into one question. Strictly obey all formatting, placement, and quota rules outlined above. Generate the JSON code now for:`;

  const handleAddEquation = () => {
    setEquations([...equations, { equation: '', method: '' }]);
  };

  const handleUpdateEquation = (index: number, field: keyof EquationEntry, value: string) => {
    const newEquations = [...equations];
    newEquations[index][field] = value;
    setEquations(newEquations);
  };

  const handleRemoveEquation = (index: number) => {
    if (equations.length > 1) {
      const newEquations = equations.filter((_, i) => i !== index);
      setEquations(newEquations);
    }
  };

  const handleCopy = () => {
    const formattedEquations = equations
      .map((eq, index) => `Equation ${index + 1}: ${eq.equation} | Method: ${eq.method}`)
      .join('\n');
    
    const finalPrompt = `${masterPrompt}\n\n${formattedEquations}`;
    navigator.clipboard.writeText(finalPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scrollToSection2 = () => {
    section2Ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-12 flex flex-col space-y-8">
      {/* Install App Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-[8px] p-6 flex flex-col sm:flex-row items-center justify-between shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-blue-900 mb-1">Install ExamDrill App</h3>
          <p className="text-blue-700 text-sm">Install our app on your device for quick access and offline capabilities.</p>
        </div>
        <button
          onClick={handleInstallClick}
          className="mt-4 sm:mt-0 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-bold transition-colors shadow-sm whitespace-nowrap"
        >
          <Download size={20} />
          Install App Now
        </button>
      </div>

      {/* Section 1: The Prompt Compartment */}
      <div className="bg-white rounded-[8px] border border-[#dee2e6] p-8 shadow-sm">
        <h2 className="text-2xl font-[600] text-gray-800 mb-2">Section 1: The Prompt Compartment</h2>
        <p className="text-gray-600 mb-6 font-medium">
          Step 1: Type what you want to practice, then copy the full prompt and paste it into your preferred AI (preferably Gemini). Wait for it to generate the JSON.
        </p>
        
        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-4">Paste your differential equations and preferred methods here.</label>
          
          <div className="space-y-4">
            {equations.map((eq, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-md bg-gray-50 relative">
                {equations.length > 1 && (
                  <button 
                    onClick={() => handleRemoveEquation(index)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remove Equation"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Equation {index + 1}</label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., y'' + 2y' + y = e^-t"
                    rows={2}
                    value={eq.equation}
                    onChange={(e) => handleUpdateEquation(index, 'equation', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Method/Constraints</label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Laplace Transform"
                    value={eq.method}
                    onChange={(e) => handleUpdateEquation(index, 'method', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleAddEquation}
            className="mt-4 flex items-center justify-center w-full py-3 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors font-medium"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Another Equation
          </button>
        </div>

        <div className="relative">
          <div className="bg-gray-50 border border-gray-200 rounded-md p-4 max-h-64 overflow-y-auto font-mono text-sm text-gray-700 whitespace-pre-wrap">
            {masterPrompt}
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleCopy}
              className={`flex items-center space-x-2 px-6 py-2 rounded-md font-medium transition-colors ${
                copied 
                  ? 'bg-green-100 text-green-700 border border-green-300' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
              }`}
            >
              {copied ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                  <span>Copy Full Prompt for AI</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Transition */}
      <div className="flex justify-center">
        <button
          onClick={scrollToSection2}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-8 py-3 rounded-full font-medium flex items-center space-x-2 transition-colors shadow-sm"
        >
          <span>Next</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
        </button>
      </div>

      {/* Section 2: The JSON Input Compartment */}
      <div ref={section2Ref} className="bg-white rounded-[8px] border border-[#dee2e6] p-8 shadow-sm">
        <h2 className="text-2xl font-[600] text-gray-800 mb-2">Paste JSON Result Here</h2>
        <p className="text-gray-600 mb-6 font-medium">
          Step 2: Paste the JSON code generated by your AI to launch the simulation.
        </p>
        
        {setupError && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-md">
            {setupError}
          </div>
        )}
        
        <textarea
          className="w-full h-64 border border-gray-300 rounded-md p-4 font-mono text-sm mb-6 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Paste your generated JSON code here..."
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
        />
        
        <div className="flex justify-end">
          <button
            onClick={handleStartExam}
            className="bg-blue-600 hover:bg-blue-700 text-white font-[600] py-3 px-8 rounded-md transition-colors shadow-sm text-lg"
          >
            Launch Quiz
          </button>
        </div>
      </div>

      {/* Install Instructions Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-[600]">Install App</h2>
              <button onClick={() => setShowInstallModal(false)} className="text-white hover:text-gray-200">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6">
              <p className="text-gray-700 mb-4">
                To install this app on your device, please follow these instructions:
              </p>
              <ul className="list-disc pl-5 space-y-3 text-gray-600 mb-6">
                <li><strong>On iOS (Safari):</strong> Tap the Share button <span className="inline-block border rounded p-1 text-xs">↑</span> at the bottom of the screen, then select <strong>"Add to Home Screen"</strong>.</li>
                <li><strong>On Android (Chrome):</strong> Tap the menu button (three dots) and select <strong>"Add to Home screen"</strong> or <strong>"Install app"</strong>.</li>
                <li><strong>On Desktop:</strong> Look for the install icon (a screen with a down arrow) in the right side of your address bar.</li>
              </ul>
              <div className="flex justify-end">
                <button
                  onClick={() => setShowInstallModal(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
