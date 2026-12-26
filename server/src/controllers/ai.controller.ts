import { Request, Response, NextFunction } from 'express';
import { AIService } from '../services/ai.service.js';

export class AIController {
  static async matchMentors(req: Request, res: Response, next: NextFunction) {
    try {
      const { skills, goals, level, max_credits } = req.body;
      const results = await AIService.matchMentors({
        skills: Array.isArray(skills) ? skills : (skills ? [skills] : []),
        goals: goals || '',
        level: level || 'beginner',
        max_credits: max_credits ? Number(max_credits) : undefined,
      });

      return res.status(200).json(results);
    } catch (err) {
      next(err);
    }
  }

  static async generateRoadmap(req: Request, res: Response, next: NextFunction) {
    try {
      const { target_role, current_level, timeframe_months } = req.body;
      if (!target_role) {
        return res.status(400).json({ error: 'target_role is required' });
      }

      const results = await AIService.generateRoadmap(
        target_role,
        current_level || 'beginner',
        timeframe_months ? Number(timeframe_months) : 6
      );

      return res.status(200).json(results);
    } catch (err) {
      next(err);
    }
  }

  static async analyzeResume(req: Request, res: Response, next: NextFunction) {
    try {
      const { target_role, resume_text } = req.body;
      if (!target_role || !resume_text) {
        return res.status(400).json({ error: 'target_role and resume_text are required' });
      }

      const results = await AIService.analyzeResumeGap(target_role, resume_text);
      return res.status(200).json(results);
    } catch (err) {
      next(err);
    }
  }

  static async moderateContent(req: Request, res: Response, next: NextFunction) {
    try {
      const { text } = req.body;
      const results = await AIService.moderateText(text || '');
      return res.status(200).json(results);
    } catch (err) {
      next(err);
    }
  }

  static async chatSkillBot(req: Request, res: Response, next: NextFunction) {
    try {
      const { query, history } = req.body;
      if (!query) {
        return res.status(400).json({ error: 'query is required' });
      }

      const results = await AIService.chatSkillBot(query, history);
      return res.status(200).json(results);
    } catch (err) {
      next(err);
    }
  }

  static async summarizeSession(req: Request, res: Response, next: NextFunction) {
    try {
      const { notes, skillTitle } = req.body;
      const results = await AIService.summarizeSessionNotes(notes || '', skillTitle);
      return res.status(200).json(results);
    } catch (err) {
      next(err);
    }
  }
}
