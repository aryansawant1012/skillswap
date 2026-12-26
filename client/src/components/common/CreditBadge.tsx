import React from 'react';
import { Coins } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface CreditBadgeProps {
  amount: number;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const CreditBadge: React.FC<CreditBadgeProps> = ({
  amount,
  size = 'md',
  showIcon = true,
  className,
}) => {
  const sizes = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-3 py-1 gap-1.5 font-semibold',
    lg: 'text-base px-4 py-1.5 gap-2 font-bold',
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 shadow-sm transition-transform hover:scale-105',
        sizes[size],
        className
      )}
      title={`${amount} SkillSwap Credits`}
    >
      {showIcon && <Coins className={cn('text-emerald-600', iconSizes[size])} />}
      <span>{amount.toLocaleString()}</span>
      <span className="text-[10px] text-emerald-600/80 uppercase tracking-wider">Credits</span>
    </div>
  );
};
