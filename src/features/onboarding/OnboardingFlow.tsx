import { useCallback, useLayoutEffect } from 'react';
import { useMe } from '../../state/MeContext';
import { PhotoStep } from './PhotoStep';

/**
 * Launch splash (index.html) → photo upgrade → main app.
 * The splash dissolves straight into the photo step on every visit (the photo is never stored).
 */
export function OnboardingFlow() {
  const { stage, setStage, onboarded, photo, completeOnboarding } = useMe();
  const afterSplash = useCallback(
    () => setStage(onboarded && photo ? 'app' : 'photo'),
    [setStage, onboarded, photo],
  );

  // Leave the 'splash' stage before first paint; the launch splash in index.html covers this moment.
  useLayoutEffect(() => {
    if (stage === 'splash') afterSplash();
  }, [stage, afterSplash]);

  return stage === 'splash' ? null : <PhotoStep onDone={completeOnboarding} />;
}
