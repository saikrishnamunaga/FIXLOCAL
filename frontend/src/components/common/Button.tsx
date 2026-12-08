import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-1.5 rounded-full gap-1.5',
    md: 'text-sm px-5 py-2.5 rounded-full gap-2',
    lg: 'text-base px-6 py-3 rounded-full gap-2.5 shadow-sm',
  };

  const variantStyles = {
    primary: 'bg-[#53564E] text-white hover:bg-[#40433C] active:bg-[#333630] focus:ring-[#53564E]',
    accent: 'bg-[#E2EF9E] text-[#343D11] font-semibold hover:bg-[#D5E583] active:bg-[#C9DC6D] focus:ring-[#E2EF9E]',
    outline: 'border border-[#53564E]/30 bg-transparent text-[#53564E] hover:bg-[#53564E]/10 active:bg-[#53564E]/15 focus:ring-[#53564E]',
    ghost: 'bg-transparent text-[#53564E] hover:bg-[#E8EAE3] active:bg-[#DDE0D7] focus:ring-[#53564E]',
    danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus:ring-red-500',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin mr-1" />
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      {children}
    </button>
  );
};
