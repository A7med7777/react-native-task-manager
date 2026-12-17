import { useEffect, useState } from 'react';
import { msUntilNextLocalMidnight, toLocalDateString } from '../domain/dates';

const currentLocalDate = () => toLocalDateString(new Date());

/** Today's local date ("YYYY-MM-DD"), updated at each local midnight. */
export function useToday(): string {
  const [today, setToday] = useState(currentLocalDate);

  useEffect(() => {
    let rolloverTimer: ReturnType<typeof setTimeout>;
    // Re-arms on every fire, so a timer that fires early just waits out the remainder.
    const scheduleRollover = () => {
      rolloverTimer = setTimeout(() => {
        setToday(currentLocalDate());
        scheduleRollover();
      }, msUntilNextLocalMidnight(new Date()));
    };
    scheduleRollover();
    return () => clearTimeout(rolloverTimer);
  }, []);

  return today;
}
