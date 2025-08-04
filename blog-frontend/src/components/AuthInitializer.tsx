'use client';

import { useEffect } from 'react';
import { useAppDispatch } from '@/hooks/redux';
import { loadUserFromStorage } from '@/store/authSlice';

export default function AuthInitializer() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(loadUserFromStorage());
  }, [dispatch]);

  return null;
}