import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!token) {
      setErrorMsg('Invalid or missing password reset token. Please request a new one.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify your entries.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token,
        new_password: newPassword,
      });
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/login?message=' + encodeURIComponent('Your password has been reset successfully. Please log in with your new credentials.'));
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to reset password. The reset link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#53564E] text-[#E2EF9E] flex items-center justify-center mx-auto shadow-sm">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Set New Password</h1>
        <p className="text-xs text-[#64685E]">
          Create a secure password with at least 8 characters, a letter, and a number.
        </p>
      </div>

      <Card className="space-y-4">
        {isSuccess ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#242721]">Password Reset Successfully!</h3>
            <p className="text-xs text-[#64685E]">
              Redirecting you to the login page now...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {!token && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>Missing reset token in URL. Please use the link provided in your email.</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                New Password <span className="text-rose-600">*</span>
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-[#8E9287] absolute left-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full text-xs pl-10 pr-10 py-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-[#8E9287] hover:text-[#242721] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Confirm New Password <span className="text-rose-600">*</span>
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-[#8E9287] absolute left-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full text-xs pl-10 pr-10 py-3 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isLoading}
              disabled={!token}
            >
              Update Password
            </Button>

            <div className="pt-2 text-center">
              <Link to="/login" className="text-xs text-[#53564E] hover:text-[#242721] font-medium">
                Return to Login
              </Link>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
};
