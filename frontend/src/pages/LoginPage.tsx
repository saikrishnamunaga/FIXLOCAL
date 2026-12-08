import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { api } from '../services/api';
import { 
  Wrench, 
  Lock, 
  Mail, 
  ArrowRight, 
  UserCheck, 
  Eye, 
  EyeOff, 
  AlertCircle,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, quickLoginAs } = useAuth();

  const redirectUrl = searchParams.get('redirect') ? decodeURIComponent(searchParams.get('redirect')!) : null;
  const redirectMessage = searchParams.get('message') ? decodeURIComponent(searchParams.get('message')!) : null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePostLoginRedirect = (userRole: string) => {
    if (redirectUrl) {
      navigate(redirectUrl);
      return;
    }
    if (userRole === 'admin') navigate('/admin/dashboard');
    else if (userRole === 'repairer') navigate('/repairer/dashboard');
    else navigate('/customer/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
        remember_me: rememberMe,
      });

      const { access_token, refresh_token, user } = res.data;
      login(access_token, user, refresh_token, rememberMe);
      handlePostLoginRedirect(user.role);
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Login failed. Please check your email and password.';
      setErrorMsg(detail);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = async (role: 'customer' | 'repairer' | 'admin') => {
    setErrorMsg('');
    setIsLoading(true);
    try {
      await quickLoginAs(role);
      handlePostLoginRedirect(role);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 group">
          <div className="w-12 h-12 rounded-2xl bg-[#53564E] text-[#E2EF9E] flex items-center justify-center mx-auto shadow-sm transition-transform group-hover:scale-105">
            <Wrench className="w-6 h-6" />
          </div>
        </Link>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Sign in to FixLocal</h1>
        <p className="text-xs text-[#64685E]">
          Hyderabad's Local Repair & Circular Reuse Marketplace
        </p>
      </div>

      {/* Redirect Message Banner if user tried to access a protected action */}
      {redirectMessage && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 shadow-2xs">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed font-medium">{redirectMessage}</div>
        </div>
      )}

      {/* Demo 1-Click Evaluation Box */}
      <div className="p-4 rounded-3xl bg-[#E2EF9E]/30 border border-[#D5E583] space-y-2.5">
        <div className="text-xs font-bold text-[#343D11] flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" /> Instant Reviewer Sign-In:
          </span>
          <span className="text-[10px] text-[#53564E]">Click to test role</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleQuickDemo('customer')}
            className="p-2 text-center rounded-xl bg-white border border-[#D5E583] text-xs font-semibold text-[#242721] hover:bg-[#E2EF9E] transition-colors cursor-pointer shadow-2xs"
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('repairer')}
            className="p-2 text-center rounded-xl bg-white border border-[#D5E583] text-xs font-semibold text-[#242721] hover:bg-[#E2EF9E] transition-colors cursor-pointer shadow-2xs"
          >
            Partner Pro
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('admin')}
            className="p-2 text-center rounded-xl bg-white border border-[#D5E583] text-xs font-semibold text-[#242721] hover:bg-[#E2EF9E] transition-colors cursor-pointer shadow-2xs"
          >
            Admin
          </button>
        </div>
      </div>

      {/* Main Login Form */}
      <Card className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Email Address <span className="text-rose-600">*</span>
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-[#8E9287] absolute left-3.5" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-xs pl-10 pr-3 py-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>
          </div>

          {/* Password with Show/Hide toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Password <span className="text-rose-600">*</span>
              </label>
              <Link to="/forgot-password" className="text-[11px] text-[#64685E] hover:underline font-medium">
                Forgot password?
              </Link>
            </div>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-[#8E9287] absolute left-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter your account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs pl-10 pr-10 py-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-[#8E9287] hover:text-[#242721] p-1 cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs text-[#53564E] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#C8CCC1] text-[#53564E] focus:ring-[#53564E] w-4 h-4"
              />
              <span>Remember me on this browser</span>
            </label>
          </div>

          {/* Submit Button */}
          <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
            Sign In to Account
          </Button>

          {/* Google Sign-in */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E8EAE3]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-[#8E9287] font-semibold">Or continue with</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => alert('Google OAuth sign-in requires Google Cloud Console client configuration in production.')}
            className="w-full py-2.5 px-4 rounded-full border border-[#E2E5DC] bg-[#F7F8F5] hover:bg-[#F0F1EB] text-xs font-semibold text-[#53564E] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            Sign in with Google
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-[#64685E]">
          Don't have an account yet?{' '}
          <Link
            to={redirectUrl ? `/register?redirect=${encodeURIComponent(redirectUrl)}` : '/register'}
            className="font-bold text-[#242721] hover:underline"
          >
            Create an account
          </Link>
        </div>
      </Card>

    </div>
  );
};
