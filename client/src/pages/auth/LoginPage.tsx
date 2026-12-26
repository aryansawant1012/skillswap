import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../../components/common/Input';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await login(data.email, data.password);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const anyErr = err as { response?: { data?: { message?: string } }; message?: string };
      setErrorMsg(
        anyErr.response?.data?.message || anyErr.message || 'Invalid email or password. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsGoogleSubmitting(true);
    try {
      await loginWithGoogle('learner');
      navigate(from, { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'Google Sign-In was unable to complete. Please try again.');
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  const handleQuickFill = (role: 'learner' | 'mentor' | 'admin') => {
    if (role === 'learner') {
      setValue('email', 'learner@skillswap.com');
      setValue('password', 'password123');
    } else if (role === 'mentor') {
      setValue('email', 'mentor@skillswap.com');
      setValue('password', 'password123');
    } else {
      setValue('email', 'admin@skillswap.com');
      setValue('password', 'admin123');
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 bg-[#FAF8F5] dark:bg-slate-950 transition-colors">
      <div className="w-full max-w-md space-y-6">
        {/* Top Logo / Welcome */}
        <div className="text-center space-y-3">
          <div className="inline-block px-4 py-1.5 bg-[#FFDE59] border-2 border-black dark:border-slate-700 font-black tracking-wider text-black text-base uppercase shadow-[4px_4px_0px_0px_#000] rounded-xl">
            SKILLSWAP
          </div>
          <h1 className="text-3xl font-black tracking-tight text-black dark:text-slate-100 uppercase">
            Sign in to SkillSwap
          </h1>
          <p className="font-mono text-xs uppercase font-bold text-slate-700 dark:text-slate-300">
            Access your skills, sessions, credits & AI roadmaps
          </p>
        </div>

        {/* Neo-Brutalist Login Card */}
        <div className="border-[3.5px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 rounded-2xl p-7 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#1e293b]">
          {errorMsg && (
            <div role="alert" className="mb-5 flex items-center gap-2 rounded-xl bg-rose-100 border-2 border-black p-3 text-xs font-bold text-rose-900 shadow-[3px_3px_0px_0px_#000]">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Google Sign-In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isSubmitting || isGoogleSubmitting}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-black dark:text-white text-xs font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#1e293b] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-60"
          >
            {isGoogleSubmitting ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
            )}
            <span>{isGoogleSubmitting ? 'Connecting...' : 'Continue with Google'}</span>
          </button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t-2 border-black dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-slate-900 px-3 font-mono font-black text-black dark:text-slate-200 tracking-wider">
                or sign in with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              leftIcon={<Mail className="w-4 h-4 text-black dark:text-slate-300" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="space-y-1">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                leftIcon={<Lock className="w-4 h-4 text-black dark:text-slate-300" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white focus:outline-none"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-3 py-3.5 px-4 bg-[#FFDE59] text-black border-2 border-black font-black text-sm uppercase tracking-wider rounded-xl shadow-[4px_4px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </form>

          {/* 1-Click Demo Accounts */}
          <div className="mt-7 pt-5 border-t-2 border-black dark:border-slate-700 space-y-2">
            <p className="font-mono text-[11px] font-black text-black dark:text-slate-200 uppercase tracking-wider text-center">
              1-Click Demo Accounts
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('learner')}
                className="py-1.5 px-2 rounded-lg border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-black dark:text-slate-200 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] dark:hover:bg-slate-700 transition-all"
              >
                Learner
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('mentor')}
                className="py-1.5 px-2 rounded-lg border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-black dark:text-slate-200 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] dark:hover:bg-slate-700 transition-all"
              >
                Mentor
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('admin')}
                className="py-1.5 px-2 rounded-lg border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-black dark:text-slate-200 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] dark:hover:bg-slate-700 transition-all"
              >
                Admin
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-center text-xs font-medium text-slate-700 dark:text-slate-300">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-black text-black dark:text-amber-400 underline ml-1">
              Create account & get 50 Credits
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
