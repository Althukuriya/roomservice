import { useEffect, useState } from 'react';

const FOOD_WINDOW_START_HOUR = 18; // 6 PM
const FOOD_WINDOW_END_HOUR = 22; // 10 PM

function checkIsWithinFoodWindow(): boolean {
  const hour = new Date().getHours();
  return hour >= FOOD_WINDOW_START_HOUR && hour < FOOD_WINDOW_END_HOUR;
}

/**
 * Returns whether food ordering is currently available (6 PM - 10 PM),
 * re-checking every minute so the UI updates live if a guest has the
 * page open across the boundary.
 */
export function useFoodOrderWindow(): boolean {
  const [isOpen, setIsOpen] = useState(checkIsWithinFoodWindow);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsOpen(checkIsWithinFoodWindow());
    }, 60_000);

    return () => clearInterval(interval);
  }, []);

  return isOpen;
}

export const FOOD_WINDOW_LABEL = '6:00 PM – 10:00 PM';