import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'white' | 'neutral' | 'accent' | 'charcoal';
  hoverEffect?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'white',
  hoverEffect = false,
  className = '',
  ...props
}) => {
  const variantStyles = {
    white: 'bg-white border border-[#E2E5DC] text-[#242721] shadow-[0_4px_20px_-4px_rgba(83,86,78,0.06)]',
    neutral: 'bg-[#F7F8F5] border border-[#E2E5DC] text-[#242721]',
    accent: 'bg-[#E2EF9E]/40 border border-[#D5E583] text-[#242721]',
    charcoal: 'bg-[#53564E] text-white border border-[#40433C]',
  };

  const hoverStyle = hoverEffect
    ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_-6px_rgba(83,86,78,0.12)] hover:border-[#53564E]/40'
    : '';

  return (
    <div
      className={`rounded-2xl p-6 ${variantStyles[variant]} ${hoverStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
