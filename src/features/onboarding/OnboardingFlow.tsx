import { useCallback } from 'react';
import { useMe } from '../../state/MeContext';
import { SplashScreen } from './SplashScreen';
import { PhotoStep } from './PhotoStep';

/** Splash → photo upload & polish → main app. Returning users (saved photo) skip the photo step. */
export function OnboardingFlow() {
  const { stage, setStage, onboarded, photo, completeOnboarding } = useMe();
  const afterSplash = useCallback(
    () => setStage(onboarded && photo ? 'app' : 'photo'),
    [setStage, onboarded, photo],
  );

  return stage === 'splash' ? <SplashScreen onDone={afterSplash} /> : <PhotoStep onDone={completeOnboarding} />;
}
