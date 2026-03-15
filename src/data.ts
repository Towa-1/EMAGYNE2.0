import { QuizData } from './types';

export const sampleQuizData: QuizData = {
  examTitle: "Differential Equations - Mid Sem Practice",
  timeLimitMinutes: 15,
  questions: [
    {
      id: 1,
      preamble: "In biomedical engineering, the rate of drug concentration in the bloodstream is modeled as:<br><br>$$ \\frac{dC}{dt} = -kC $$<br><br>where:<br>• $C(t)$ = Concentration of the drug at time $t$<br>• $k$ = Decay constant<br>• $C_0$ = Initial drug concentration<br><br>Use this preamble to answer the following questions.",
      steps: [
        {
          id: 1,
          text: "1. The given ODE can be classified as a [INPUT] equation.",
          inputType: "dropdown",
          options: ["first-order linear homogeneous", "first-order linear non-homogeneous", "second-order", "exact"],
          correctAnswer: "first-order linear homogeneous"
        },
        {
          id: 2,
          text: "2. The integrating factor for the differential equation can be determined as? [INPUT]",
          inputType: "radio",
          options: ["$e^{-kt^2}$", "$e^{kt}$", "$e^{-kt}$", "$e^{kt^2}$"],
          correctAnswer: "$e^{kt}$"
        },
        {
          id: 3,
          text: "3. Hence the concentration of the drug at any time $t$ is defined as $C(t) =$ [INPUT]",
          inputType: "radio",
          options: ["$C_0e^{-kt}$", "$C_0e^{-kt^2}$", "$C_0e^{kt^2}$", "$C_0e^{kt}$"],
          correctAnswer: "$C_0e^{-kt}$"
        },
        {
          id: 4,
          text: "4. Given an initial drug concentration of 33.25 mg/L and a decay constant of 0.1, the drug concentration after 3 hour(s) is [INPUT] mg/L. Answer to 2dp.",
          inputType: "numeric",
          options: [],
          correctAnswer: "24.63"
        }
      ]
    }
  ]
};
