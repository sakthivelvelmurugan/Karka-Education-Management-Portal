import React, { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hoverEffect?: boolean;
  onClick?: () => void;
  id?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  hoverEffect = true,
  onClick,
  id
}) => {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`
        bg-white/85 backdrop-blur-md
        border border-slate-200/80
        rounded-2xl
        shadow-[0_4px_20px_rgb(37,99,235,0.04)]
        ${hoverEffect ? 'hover:shadow-[0_8px_30px_rgb(37,99,235,0.08)] hover:-translate-y-0.5 transition-all duration-200' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
