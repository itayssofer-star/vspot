import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { OnboardingStage, PolishPreset } from '../types';
import { usePersistentState } from '../hooks/usePersistentState';

interface MeValue {
  stage: OnboardingStage;
  setStage: (s: OnboardingStage) => void;
  /** True once the photo step was completed (persisted). */
  onboarded: boolean;
  completeOnboarding: () => void;
  name: string;
  setName: (n: string) => void;
  /** Data URL (persisted). */
  photo: string | null;
  setPhoto: (src: string | null) => void;
  preset: PolishPreset;
  setPreset: (p: PolishPreset) => void;
  restartOnboarding: () => void;
}

const MeContext = createContext<MeValue | null>(null);

/**
 * The current user. Name, photo, polish preset and onboarding completion are kept in localStorage;
 * the splash still plays on every visit, then returning users go straight to the app.
 */
export function MeProvider({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<OnboardingStage>('splash');
  const [onboarded, setOnboarded] = usePersistentState('onboarded', false);
  const [name, setName] = usePersistentState('name', '');
  const [photo, setPhoto] = usePersistentState<string | null>('photo', null);
  const [preset, setPreset] = usePersistentState<PolishPreset>('preset', 'natural');

  const completeOnboarding = useCallback(() => {
    setOnboarded(true);
    setStage('app');
  }, [setOnboarded]);

  const restartOnboarding = useCallback(() => {
    setOnboarded(false);
    setStage('photo');
  }, [setOnboarded]);

  return (
    <MeContext.Provider
      value={{ stage, setStage, onboarded, completeOnboarding, name, setName, photo, setPhoto, preset, setPreset, restartOnboarding }}
    >
      {children}
    </MeContext.Provider>
  );
}

export function useMe() {
  const ctx = useContext(MeContext);
  if (!ctx) throw new Error('useMe must be used inside <MeProvider>');
  return ctx;
}
