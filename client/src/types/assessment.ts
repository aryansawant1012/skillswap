export interface TestCaseItem {
  name: string;
  testCode: string;
  expectedDisplay: string;
}

export interface AssessmentItem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  instructions: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  timeMinutes: number;
  starterCode: string;
  testCases: TestCaseItem[];
  xpReward: number;
  badgeTitle: string;
  tags: string[];
  userStatus?: {
    isPassed: boolean;
    scorePercent: number;
    completedAt?: string;
  };
  createdAt: string;
}

export interface AssessmentSubmissionResult {
  isPassed: boolean;
  scorePercent: number;
  passedTests: number;
  totalTests: number;
  xpAwarded: number;
  badgeTitle: string | null;
  testResults: Array<{
    name: string;
    passed: boolean;
    expected: string;
    actual?: any;
    error?: string;
  }>;
}
