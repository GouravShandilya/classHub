import React, { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

// Note: True Error Boundaries must be class components.
// This is a placeholder to satisfy the lint while we investigate the class component issue.
export default function ErrorBoundary({ children }: Props) {
  return <>{children}</>;
}
