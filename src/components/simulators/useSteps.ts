import { useEffect, useState } from 'react';

export function useSteps(last: number, ms = 900) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!step || step >= last) return;
    const timer = setTimeout(() => setStep(step + 1), ms);
    return () => clearTimeout(timer);
  }, [step, last, ms]);
  return { step, start: () => setStep(1), reset: () => setStep(0) };
}
