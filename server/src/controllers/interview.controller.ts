import { Request, Response, NextFunction } from 'express';
import { AIService } from '../services/ai.service.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getInterviewQuestions = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { track = 'backend', seniority = 'senior' } = req.body;
    const result = await AIService.generateInterviewQuestions(String(track), String(seniority));
    sendSuccess(res, result, 'Interview questions generated successfully');
  } catch (err) {
    next(err);
  }
};

export const evaluateInterviewAnswer = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { track = 'backend', seniority = 'senior', question, answer } = req.body;

    if (!question || !answer) {
      throw ApiError.badRequest('Question and answer text are required for AI evaluation');
    }

    const evaluation = await AIService.evaluateInterviewAnswer(
      String(track),
      String(seniority),
      String(question),
      String(answer)
    );

    sendSuccess(res, evaluation, 'Interview response evaluated successfully');
  } catch (err) {
    next(err);
  }
};
