import React, { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLoyalty } from '@/context/LoyaltyContext';

export function ProtectedRoute({ children, requireAdmin = false }) {
  const { currentUser } = useLoyalty();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!currentUser) {
      setLocation('/');
      return;
    }

    if (requireAdmin && currentUser.role !== 'admin') {
      setLocation('/dashboard');
    }
  }, [currentUser, setLocation, requireAdmin]);

  if (!currentUser) return null;
  if (requireAdmin && currentUser.role !== 'admin') return null;

  return <>{children}</>;
}
