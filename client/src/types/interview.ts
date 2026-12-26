export interface InterviewQuestion {
  id: number;
  track: string;
  seniority: string;
  stage: string;
  question: string;
  hint: string;
}

export interface InterviewEvaluationBreakdown {
  technicalDepth: number;
  clarityStructure: number;
  edgeCases: number;
  confidenceDelivery: number;
}

export interface InterviewEvaluationResult {
  success: boolean;
  evaluatedAt: string;
  overallScore: number;
  seniorityVerdict?: string;
  breakdown: InterviewEvaluationBreakdown;
  wordCount: number;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
  followUpQuestion: string;
}
