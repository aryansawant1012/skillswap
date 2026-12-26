import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Lock,
  Mail,
  User as UserIcon,
  Tag,
  AlertCircle,
  Eye,
  EyeOff,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../../components/common/Input';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['learner', 'mentor']),
  headline: z.string().optional(),
  skillsString: z.string().optional(),
  consent: z.boolean().refine((val) => val === true, {
    message: 'You must agree to the Terms, Privacy Policy, and Cookie Policy to proceed.',
  }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { register: registerUser, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'learner' | 'mentor'>('learner');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'learner',
      headline: '',
      skillsString: '',
      consent: false,
    },
  });

  const handleRoleChange = (role: 'learner' | 'mentor') => {
    setSelectedRole(role);
    setValue('role', role);
  };

  const onSubmit = async (data: RegisterFormValues) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const skillsArray = data.skillsString
        ? data.skillsString
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s.length > 0)
        : [];

      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        headline: data.headline,
        skillsOffered: data.role === 'mentor' ? skillsArray : [],
        skillsWanted: data.role === 'learner' ? skillsArray : [],
      });

      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const anyErr = err as { response?: { data?: { message?: string } }; message?: string };
      setErrorMsg(
        anyErr.response?.data?.message || anyErr.message || 'Registration failed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setErrorMsg(null);
    setIsGoogleSubmitting(true);
    try {
      await loginWithGoogle(selectedRole);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const anyErr = err as { response?: { data?: { message?: string } }; message?: string };
      setErrorMsg(
        anyErr.response?.data?.message || anyErr.message || 'Google sign-up failed. Please try again.'
      );
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Header Icon & Tag */}
        <div className="flex justify-center mb-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFDE59] border-2 border-black dark:border-slate-700 font-mono text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000] rounded-lg">
            <Sparkles className="w-3.5 h-3.5 text-black" />
            <span>50 Free Welcome Credits</span>
          </div>
        </div>

        <h1 className="text-center font-black text-2xl sm:text-3xl uppercase tracking-tight text-black dark:text-slate-100">
          Join SkillSwap India
        </h1>
        <p className="mt-1 text-center text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
          Exchange knowledge 1-on-1 • Zero tuition fees • 100% Peer barter
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Welcome Bonus Notice */}
        <div className="mb-4 flex items-center justify-between p-3 rounded-xl border-2 border-black dark:border-slate-700 bg-[#FFDE59] text-black shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center font-mono font-bold text-xs">
              50
            </div>
            <div>
              <p className="font-mono text-xs font-black uppercase">Initial Deposit Granted</p>
              <p className="text-[11px] font-semibold text-slate-900 leading-tight">
                Instantly book 1-on-1 sessions or workshops upon signup.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-black text-white font-mono font-bold text-[10px] uppercase rounded-md">
            FREE
          </span>
        </div>

        {/* Neo-Brutalist Register Card */}
        <div className="border-[3.5px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 rounded-2xl p-7 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#1e293b]">
          {errorMsg && (
            <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl bg-rose-100 border-2 border-black p-3 text-xs font-bold text-rose-900 shadow-[3px_3px_0px_0px_#000]">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Role Selection Tabs */}
          <div className="space-y-1.5 mb-5">
            <label className="block font-mono text-xs font-black uppercase tracking-wider text-black dark:text-slate-200">
              I want to join SkillSwap as:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoleChange('learner')}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 border-black dark:border-slate-700 p-3 text-xs font-black uppercase tracking-wide transition-all ${
                  selectedRole === 'learner'
                    ? 'bg-[#FFDE59] text-black shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#334155] translate-x-[-1px] translate-y-[-1px]'
                    : 'bg-white dark:bg-slate-800 text-black dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <BookOpen className="w-4 h-4 text-black dark:text-slate-200 stroke-[2.5]" />
                <span>Learner (Learn)</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('mentor')}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 border-black dark:border-slate-700 p-3 text-xs font-black uppercase tracking-wide transition-all ${
                  selectedRole === 'mentor'
                    ? 'bg-[#FFDE59] text-black shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#334155] translate-x-[-1px] translate-y-[-1px]'
                    : 'bg-white dark:bg-slate-800 text-black dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-black dark:text-slate-200 stroke-[2.5]" />
                <span>Mentor (Teach)</span>
              </button>
            </div>
          </div>

          {/* Google Sign-Up Option */}
          <button
            type="button"
            onClick={handleGoogleSignUp}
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
            <span>{isGoogleSubmitting ? 'Connecting...' : `Sign up with Google as ${selectedRole === 'mentor' ? 'Mentor' : 'Learner'}`}</span>
          </button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t-2 border-black dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-slate-900 px-3 font-mono font-black text-black dark:text-slate-200 tracking-wider">
                or register with credentials
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="e.g. Alex Morgan"
              leftIcon={<UserIcon className="w-4 h-4 text-black dark:text-slate-300" />}
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="alex@example.com"
              leftIcon={<Mail className="w-4 h-4 text-black dark:text-slate-300" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Professional Headline"
              placeholder={
                selectedRole === 'mentor'
                  ? 'e.g. Senior Frontend Dev & React Mentor'
                  : 'e.g. CS Student curious about AI & Cloud'
              }
              error={errors.headline?.message}
              {...register('headline')}
            />

            <Input
              label={
                selectedRole === 'mentor'
                  ? 'Skills You Can Teach (Comma-separated)'
                  : 'Skills You Want to Learn (Comma-separated)'
              }
              placeholder="e.g. React, TypeScript, Python, UI Design"
              leftIcon={<Tag className="w-4 h-4 text-black dark:text-slate-300" />}
              helperText="You can customize and add more skills anytime from your profile."
              {...register('skillsString')}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 6 characters"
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

            {/* Form Consent Checkbox */}
            <div className="space-y-1 pt-2">
              <label htmlFor="consent-checkbox" className="flex items-start gap-2.5 cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  id="consent-checkbox"
                  aria-invalid={!!errors.consent}
                  className="mt-0.5 w-4 h-4 rounded border-2 border-black dark:border-slate-600 text-black dark:text-amber-400 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  {...register('consent')}
                />
                <span className="leading-tight">
                  I agree to the{' '}
                  <Link to="/terms" target="_blank" className="underline font-black text-black dark:text-amber-400 hover:text-slate-800">
                    Terms & Conditions
                  </Link>
                  ,{' '}
                  <Link to="/privacy" target="_blank" className="underline font-black text-black dark:text-amber-400 hover:text-slate-800">
                    Privacy Policy
                  </Link>
                  , and{' '}
                  <Link to="/cookies" target="_blank" className="underline font-black text-black dark:text-amber-400 hover:text-slate-800">
                    Cookie Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.consent && (
                <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-bold pl-6">
                  {errors.consent.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-3 py-3.5 px-4 bg-[#FFDE59] text-black border-2 border-black font-black text-sm uppercase tracking-wider rounded-xl shadow-[4px_4px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Creating Account...' : 'Create Free Account & Claim 50 Credits'}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-center text-xs font-medium text-slate-700 dark:text-slate-300">
            Already have an account?{' '}
            <Link to="/login" className="font-black text-black dark:text-amber-400 underline ml-1">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
