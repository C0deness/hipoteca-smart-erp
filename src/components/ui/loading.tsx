import React from 'react';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

interface LoadingProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Loading: React.FC<LoadingProps> = ({ 
  message = "Cargando...", 
  size = 'md',
  className 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  return (
    <div className={cn(
      "flex flex-col items-center justify-center gap-3 p-8",
      className
    )}>
      <Spinner className={sizeClasses[size]} />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
};

export { Loading };




