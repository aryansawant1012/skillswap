import { Request, Response, NextFunction } from 'express';
import { Availability, IAvailability } from '../models/Availability.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

export const getMentorAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { mentorId } = req.params;
    const { date } = req.query; // e.g. "2026-09-10"

    let availability = await Availability.findOne({ mentor: mentorId });

    // If mentor hasn't customized availability yet, generate standard default
    if (!availability) {
      availability = new Availability({
        mentor: mentorId,
        timeZone: 'UTC',
        weeklySlots: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 2, startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 3, startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 4, startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 5, startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 6, startTime: '10:00', endTime: '16:00', isEnabled: false },
          { dayOfWeek: 0, startTime: '10:00', endTime: '16:00', isEnabled: false },
        ],
      });
    }

    // If specific date requested, generate calculated 1-hour booking slots
    let slotsForDay: string[] = [];
    if (date && typeof date === 'string') {
      const targetDate = new Date(date);
      const dayOfWeek = targetDate.getDay();

      const dayConfig = availability.weeklySlots.find(
        (s) => s.dayOfWeek === dayOfWeek && s.isEnabled
      );

      if (dayConfig && !availability.customBlockedDates.includes(date)) {
        // Generate hourly slots between start and end time
        const [startHour] = dayConfig.startTime.split(':').map(Number);
        const [endHour] = dayConfig.endTime.split(':').map(Number);

        for (let h = startHour; h < endHour; h++) {
          const formattedStart = `${h.toString().padStart(2, '0')}:00`;
          const formattedEnd = `${(h + 1).toString().padStart(2, '0')}:00`;
          slotsForDay.push(`${formattedStart} - ${formattedEnd}`);
        }
      }
    }

    sendSuccess(
      res,
      {
        availability,
        requestedDate: date || null,
        availableSlots: slotsForDay,
      },
      'Mentor availability fetched'
    );
  } catch (error) {
    next(error);
  }
};

export const getMyAvailability = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    let availability = await Availability.findOne({ mentor: req.user._id });
    if (!availability) {
      availability = await Availability.create({
        mentor: req.user._id,
        timeZone: 'UTC',
      });
    }

    sendSuccess(res, availability, 'Your availability schedule');
  } catch (error) {
    next(error);
  }
};

export const updateMyAvailability = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { timeZone, sessionDurationMinutes, bufferMinutes, weeklySlots, customBlockedDates } =
      req.body;

    const availability = await Availability.findOneAndUpdate(
      { mentor: req.user._id },
      {
        $set: {
          timeZone: timeZone || 'UTC',
          sessionDurationMinutes: sessionDurationMinutes || 60,
          bufferMinutes: bufferMinutes ?? 15,
          weeklySlots: weeklySlots || [],
          customBlockedDates: customBlockedDates || [],
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    sendSuccess(res, availability, 'Availability schedule updated successfully');
  } catch (error) {
    next(error);
  }
};
