import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar as CalendarIcon, Clock, ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { api } from '../../api/client';
import { Skeleton } from '../common/Skeleton';
import { Badge } from '../common/Badge';

export interface AvailabilityPickerProps {
  mentorId: string;
  onSelectSlot: (date: string, timeSlot: string) => void;
  selectedDate?: string;
  selectedSlot?: string;
}

export const AvailabilityPicker: React.FC<AvailabilityPickerProps> = ({
  mentorId,
  onSelectSlot,
  selectedDate: initialSelectedDate,
  selectedSlot: initialSelectedSlot,
}) => {
  // Generate next 10 days
  const availableDates = React.useMemo(() => {
    const dates: Array<{ dateStr: string; dayName: string; dayNumber: number; monthName: string }> = [];
    const today = new Date();

    for (let i = 1; i <= 10; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNumber = d.getDate();
      const monthName = d.toLocaleDateString('en-US', { month: 'short' });
      dates.push({ dateStr, dayName, dayNumber, monthName });
    }
    return dates;
  }, []);

  const [activeDate, setActiveDate] = useState<string>(
    initialSelectedDate || availableDates[0]?.dateStr || ''
  );
  const [activeSlot, setActiveSlot] = useState<string>(initialSelectedSlot || '');

  // Fetch mentor availability for activeDate
  const { data, isLoading } = useQuery({
    queryKey: ['mentor-availability', mentorId, activeDate],
    queryFn: async () => {
      const res = await api.get(`/availability/mentor/${mentorId}?date=${activeDate}`);
      return res.data?.data as {
        availability: { timeZone: string; sessionDurationMinutes: number };
        availableSlots: string[];
      };
    },
    enabled: !!mentorId && !!activeDate,
  });

  const handleSelect = (slot: string) => {
    setActiveSlot(slot);
    onSelectSlot(activeDate, slot);
  };

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-subtle">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-brand-600" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Select Date & Available Slot
          </h4>
        </div>
        <Badge variant="outline" size="sm">
          {data?.availability?.timeZone || 'UTC'} Time
        </Badge>
      </div>

      {/* Date Carousel */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {availableDates.map((item) => {
          const isSelected = activeDate === item.dateStr;
          return (
            <button
              key={item.dateStr}
              type="button"
              onClick={() => {
                setActiveDate(item.dateStr);
                setActiveSlot('');
              }}
              className={`flex-shrink-0 w-16 py-2.5 rounded-xl border flex flex-col items-center justify-center transition-all ${
                isSelected
                  ? 'border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-500/20'
                  : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-white hover:border-slate-300'
              }`}
            >
              <span className="text-[10px] font-medium uppercase opacity-80">{item.dayName}</span>
              <span className="text-base font-bold leading-tight">{item.dayNumber}</span>
              <span className="text-[9px] uppercase opacity-70">{item.monthName}</span>
            </button>
          );
        })}
      </div>

      {/* Slots Section */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Available Time Slots:</span>
          <span>{data?.availableSlots?.length || 0} slots found</span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} height={38} className="rounded-xl" />
            ))}
          </div>
        ) : data?.availableSlots && data.availableSlots.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {data.availableSlots.map((slot) => {
              const isSlotSelected = activeSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => handleSelect(slot)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                    isSlotSelected
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/30 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-brand-300'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{slot}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-400 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Mentor has no available openings configured for this day. Please pick another date.
          </div>
        )}
      </div>

      {activeSlot && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>
            Selected Slot: <strong>{activeDate}</strong> at <strong>{activeSlot}</strong>
          </span>
        </div>
      )}
    </div>
  );
};
