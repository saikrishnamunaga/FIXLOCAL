import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Wrench, Mail, ArrowLeft, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', {
        email: email.trim().toLowerCase(),
      });
      setSubmitted(true);
      setMessage(res.data.message || 'If an account exists, a password reset email has been sent.');
      if (res.data.dev_reset_url) {
        setDevResetUrl(res.data.dev_reset_url);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Unable to process request. Please check your email.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 group">
          <div className="w-12 h-12 rounded-2xl bg-[#53564E] text-[#E2EF9E] flex items-center justify-center mx-auto shadow-sm transition-transform group-hover:scale-105">
            <KeyRound className="w-6 h-6" />
          </div>
        </Link>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Forgot Password</h1>
        <p className="text-xs text-[#64685E]">
          Enter your registered email address and we'll send you a password reset link.
        </p>
      </div>

      <Card className="space-y-4">
        {submitted ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#242721]">Reset Link Dispatched</h3>
            <p className="text-xs text-[#64685E] leading-relaxed">
              {message}
            </p>

            {devResetUrl && (
              <div className="p-3 bg-[#E2EF9E]/30 border border-[#D5E583] rounded-2xl text-left space-y-2">
                <span className="text-[11px] font-bold text-[#343D11] block">
                  Development Simulation Mode:
                </span>
                <p className="text-[11px] text-[#53564E]">
                  In local testing without an SMTP email server, click the reset link directly:
                </p>
                <Link
                  to={devResetUrl}
                  className="inline-block text-xs font-bold text-[#3E4B18] bg-white px-3 py-1.5 rounded-lg border border-[#D5E583] hover:bg-[#E2EF9E] transition-colors"
                >
                  Proceed to Reset Password &rarr;
                </Link>
              </div>
            )}

            <div className="pt-2">
              <Link to="/login">
                <Button variant="outline" className="w-full">
                  Return to Sign In
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#53564E] uppercase tracking-wider block">
                Your Email Address <span className="text-rose-600">*</span>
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

            <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
              Send Reset Link
            </Button>

            <div className="pt-2 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs text-[#53564E] hover:text-[#242721] font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
              </Link>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
};
