import React from 'react';
import { Loading } from '@/components/ui/loading';
import { Main } from '@/components/layout/main';
import { UnifiedHeader } from '@/components/layout/unified-header';

interface LoadingPageProps {
  message?: string;
  showHeader?: boolean;
}

export const LoadingPage: React.FC<LoadingPageProps> = ({ 
  message = "Cargando página...", 
  showHeader = true 
}) => {
  return (
    <>
      {showHeader && <UnifiedHeader />}
      <Main>
        <Loading message={message} size="lg" />
      </Main>
    </>
  );
};




