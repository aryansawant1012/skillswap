import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      className={`relative inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-black dark:text-amber-400 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] dark:hover:bg-slate-700 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${className}`}
    >
      {theme === 'light' ? (
        <Moon className="w-4 h-4 stroke-[2.5] text-slate-800" />
      ) : (
        <Sun className="w-4 h-4 stroke-[2.5] text-amber-400" />
      )}
    </button>
  );
};
