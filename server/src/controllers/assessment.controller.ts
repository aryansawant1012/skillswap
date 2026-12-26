import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Assessment } from '../models/Assessment.js';
import { UserAssessment } from '../models/UserAssessment.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Get all coding challenges with user pass status
 * GET /api/assessments
 */
export const getAssessments = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { difficulty, category } = req.query;
    const filter: Record<string, any> = {};

    if (difficulty && difficulty !== 'all') {
      filter.difficulty = difficulty;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }

    const assessments = await Assessment.find(filter)
      .select('-solutionTemplate')
      .sort({ createdAt: 1 })
      .lean();

    let userSubmissions: Record<string, any> = {};
    if (req.user) {
      const userAssessments = await UserAssessment.find({ user: req.user._id }).lean();
      for (const ua of userAssessments) {
        userSubmissions[ua.assessment.toString()] = {
          isPassed: ua.isPassed,
          scorePercent: ua.scorePercent,
          completedAt: ua.completedAt,
        };
      }
    }

    const enriched = assessments.map((a) => ({
      ...a,
      userStatus: userSubmissions[a._id.toString()] || {
        isPassed: false,
        scorePercent: 0,
      },
    }));

    sendSuccess(res, enriched, 'Assessments catalog retrieved');
  } catch (err) {
    next(err);
  }
};

/**
 * Get single assessment details & starter code
 * GET /api/assessments/:id
 */
export const getAssessmentById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const assessment = await Assessment.findById(id).select('-solutionTemplate').lean();

    if (!assessment) throw ApiError.notFound('Assessment challenge not found');

    let userStatus = null;
    if (req.user) {
      userStatus = await UserAssessment.findOne({
        user: req.user._id,
        assessment: assessment._id,
      }).lean();
    }

    sendSuccess(res, { assessment, userStatus }, 'Assessment details retrieved');
  } catch (err) {
    next(err);
  }
};

/**
 * Submit code solution and execute automated test assertions
 * POST /api/assessments/:id/submit
 */
export const submitAssessment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();
    const currentUser = req.user;

    const { id } = req.params;
    const { code } = req.body;

    if (!code || typeof code !== 'string') {
      throw ApiError.badRequest('Solution code is required');
    }

    const assessment = await Assessment.findById(id);
    if (!assessment) throw ApiError.notFound('Assessment not found');

    // Run test assertions in simulated sandbox
    const testResults: Array<{
      name: string;
      passed: boolean;
      expected: string;
      actual?: any;
      error?: string;
    }> = [];

    let passedCount = 0;

    for (const tc of assessment.testCases) {
      try {
        // Construct runnable assertion wrapper
        const testHarness = `
          ${code}
          ${tc.testCode}
        `;
        const runFn = new Function(testHarness);
        const result = runFn();

        if (result === true || result === undefined) {
          testResults.push({
            name: tc.name,
            passed: true,
            expected: tc.expectedDisplay,
            actual: 'Assertion passed',
          });
          passedCount++;
        } else {
          testResults.push({
            name: tc.name,
            passed: false,
            expected: tc.expectedDisplay,
            actual: String(result),
          });
        }
      } catch (err: any) {
        testResults.push({
          name: tc.name,
          passed: false,
          expected: tc.expectedDisplay,
          error: err?.message || 'Runtime exception during test execution',
        });
      }
    }

    const totalTests = assessment.testCases.length;
    const scorePercent = totalTests > 0 ? Math.round((passedCount / totalTests) * 100) : 0;
    const isPassed = scorePercent === 100;

    let xpAwarded = 0;
    if (isPassed) {
      xpAwarded = assessment.xpReward || 150;
      // Increment user reputation/XP
      await User.findByIdAndUpdate(currentUser._id, {
        $inc: { reputation: xpAwarded },
      });
    }

    // Persist or update UserAssessment
    const userAssessment = await UserAssessment.findOneAndUpdate(
      { user: currentUser._id, assessment: assessment._id },
      {
        submittedCode: code,
        passedTests: passedCount,
        totalTests,
        scorePercent,
        isPassed,
        xpAwarded,
        completedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    sendSuccess(
      res,
      {
        isPassed,
        scorePercent,
        passedTests: passedCount,
        totalTests,
        xpAwarded,
        badgeTitle: isPassed ? assessment.badgeTitle : null,
        testResults,
        submission: userAssessment,
      },
      isPassed
        ? `Congratulations! All ${totalTests} test cases passed. Earned +${xpAwarded} XP!`
        : `Assessment incomplete: ${passedCount}/${totalTests} tests passed (${scorePercent}%).`
    );
  } catch (err) {
    next(err);
  }
};
