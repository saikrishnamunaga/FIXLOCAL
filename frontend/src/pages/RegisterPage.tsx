import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { api } from '../services/api';
import { UserRole } from '../types';
import { 
  Wrench, 
  User, 
  Lock, 
  Mail, 
  Phone, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  CheckCircle2, 
  Briefcase 
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const redirectUrl = searchParams.get('redirect') ? decodeURIComponent(searchParams.get('redirect')!) : null;

  const [role, setRole] = useState<UserRole>(
    searchParams.get('role') === 'repairer' ? 'repairer' : 'customer'
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    if (!termsAccepted) {
      setErrorMsg('Please accept the Terms of Service and Privacy Policy to proceed.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await api.post('/auth/register', {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        confirm_password: confirmPassword,
        role,
        terms_accepted: termsAccepted,
      });

      const { access_token, refresh_token, user, dev_notice, dev_verification_url } = res.data;
      login(access_token, user, refresh_token, true);

      if (dev_notice) {
        setSuccessNotice(dev_notice);
      }

      setTimeout(() => {
        if (redirectUrl) {
          navigate(redirectUrl);
          return;
        }
        if (role === 'repairer') {
          navigate('/repairer/dashboard');
        } else {
          navigate('/customer/dashboard');
        }
      }, 800);
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Registration failed. Please check your details.';
      setErrorMsg(detail);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 space-y-6">
      
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 group">
          <div className="w-12 h-12 rounded-2xl bg-[#53564E] text-[#E2EF9E] flex items-center justify-center mx-auto shadow-sm transition-transform group-hover:scale-105">
            <Wrench className="w-6 h-6" />
          </div>
        </Link>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Create a FixLocal Account</h1>
        <p className="text-xs text-[#64685E]">
          Join Hyderabad's circular repair network & support local technicians.
        </p>
      </div>

      {/* Account Type Selection */}
      <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#E8EAE3] border border-[#E2E5DC] text-xs font-bold">
        <button
          type="button"
          onClick={() => setRole('customer')}
          className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            role === 'customer'
              ? 'bg-white text-[#242721] shadow-2xs'
              : 'text-[#64685E] hover:text-[#242721]'
          }`}
        >
          <User className="w-4 h-4" />
          <span>I am a Customer</span>
        </button>
        <button
          type="button"
          onClick={() => setRole('repairer')}
          className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            role === 'repairer'
              ? 'bg-white text-[#242721] shadow-2xs'
              : 'text-[#64685E] hover:text-[#242721]'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Repair Partner Pro</span>
        </button>
      </div>

      <Card className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successNotice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              {role === 'repairer' ? 'Technician / Business Name' : 'Full Name'} <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              placeholder={role === 'repairer' ? 'e.g. Sri Sai Electricals' : 'e.g. Priya Sharma'}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
            />
          </div>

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

          {/* Mobile Number */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
              Mobile Number (Hyderabad) <span className="text-rose-600">*</span>
            </label>
            <div className="relative flex items-center">
              <Phone className="w-4 h-4 text-[#8E9287] absolute left-3.5" />
              <input
                type="tel"
                required
                placeholder="+91 98480 00000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-xs pl-10 pr-3 py-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Password <span className="text-rose-600">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Min 8 chars, 1 digit"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs pr-9 p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 text-[#8E9287] hover:text-[#242721] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Confirm Password <span className="text-rose-600">*</span>
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full text-xs p-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
              />
            </div>
          </div>

          {/* Terms and Conditions Checkbox */}
          <label className="flex items-start gap-2.5 text-xs text-[#53564E] cursor-pointer pt-1">
            <input
              type="checkbox"
              required
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 rounded border-[#C8CCC1] text-[#53564E] focus:ring-[#53564E] w-4 h-4 cursor-pointer"
            />
            <span className="leading-relaxed">
              I agree to the <Link to="/how-it-works" className="font-bold underline">Terms of Service</Link>, repair service protocols, and <Link to="/sustainability" className="font-bold underline">Privacy Policy</Link>.
            </span>
          </label>

          <Button type="submit" variant="accent" className="w-full" isLoading={isLoading}>
            {role === 'repairer' ? 'Register as Repair Partner Pro' : 'Create Free Account'}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-[#64685E]">
          Already registered?{' '}
          <Link
            to={redirectUrl ? `/login?redirect=${encodeURIComponent(redirectUrl)}` : '/login'}
            className="font-bold text-[#242721] hover:underline"
          >
            Sign in here
          </Link>
        </div>
      </Card>

    </div>
  );
};
