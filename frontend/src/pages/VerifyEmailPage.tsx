import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { CheckCircle2, AlertCircle, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { user, isAuthenticated } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      setErrorMsg('No verification token found in URL.');
      return;
    }

    const verify = async () => {
      try {
        const res = await api.get(`/auth/verify-email?token=${token}`);
        setIsSuccess(true);
        setMessage(res.data.message || 'Your email address has been verified successfully!');
      } catch (err: any) {
        setIsSuccess(false);
        setErrorMsg(err.response?.data?.detail || 'Verification token is invalid or has expired.');
      } finally {
        setIsLoading(false);
      }
    };

    verify();
  }, [token]);

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#53564E] text-[#E2EF9E] flex items-center justify-center mx-auto shadow-sm">
          <Mail className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Email Verification</h1>
        <p className="text-xs text-[#64685E]">
          Confirming your email address for FixLocal Hyderabad
        </p>
      </div>

      <Card className="text-center py-6 space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-[#53564E] border-t-transparent animate-spin mx-auto" />
            <p className="text-xs text-[#64685E]">Verifying your email token...</p>
          </div>
        ) : isSuccess ? (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#242721]">Email Verified!</h3>
            <p className="text-xs text-[#64685E] leading-relaxed">
              {message}
            </p>
            <div className="pt-2">
              <Link to={isAuthenticated ? (user?.role === 'repairer' ? '/repairer/dashboard' : '/customer/dashboard') : '/login'}>
                <Button variant="primary" className="w-full">
                  {isAuthenticated ? 'Go to Dashboard' : 'Sign In Now'}
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#242721]">Verification Failed</h3>
            <p className="text-xs text-rose-700 leading-relaxed">
              {errorMsg}
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <Link to="/login">
                <Button variant="outline" className="w-full">
                  Back to Login
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
