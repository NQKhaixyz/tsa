'use client';
import { useState, useEffect } from 'react';

export function useCountdown(endTimeISO: string | null) {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (!endTimeISO) return;

    const calculateRemaining = () => {
      const remaining = new Date(endTimeISO).getTime() - Date.now();
      return Math.max(0, Math.floor(remaining / 1000));
    };

    setTimeLeft(calculateRemaining());

    const interval = setInterval(() => {
      const remaining = calculateRemaining();
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endTimeISO]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isExpired = timeLeft <= 0 && endTimeISO !== null;
  const isWarning = timeLeft > 0 && timeLeft < 300;

  return { timeLeft, formatted, isExpired, isWarning };
}
