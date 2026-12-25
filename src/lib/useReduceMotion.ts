import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

let lastKnown = false;

/** The system's Reduce Motion setting. Remembered between screens, so only the very first read is late. */
export function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(lastKnown);
  useEffect(() => {
    const update = (value: boolean) => {
      lastKnown = value;
      setReduceMotion(value);
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(update);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
    return () => subscription.remove();
  }, []);
  return reduceMotion;
}
