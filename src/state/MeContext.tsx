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
  /** Data URL, kept in memory only: every visit starts with an empty photo slot. */
  photo: string | null;
  setPhoto: (src: string | null) => void;
  preset: PolishPreset;
  setPreset: (p: PolishPreset) => void;
  restartOnboarding: () => void;
}

const MeContext = createContext<MeValue | null>(null);

// Older builds saved the photo and slider tune; remove those copies so nothing old reappears.
try {
  localStorage.removeItem('vibespot.photo');
  localStorage.removeItem('vibespot.polishTune');
  sessionStorage.removeItem('vibespot.photo');
} catch {
  /* storage unavailable */
}

/**
 * The current user. Name, polish preset and onboarding completion are kept in localStorage; the photo is not,
 * so every visit plays the splash and then opens the photo step with an empty slot.
 */
export function MeProvider({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<OnboardingStage>('splash');
  const [onboarded, setOnboarded] = usePersistentState('onboarded', false);
  const [name, setName] = usePersistentState('name', '');
  const [photo, setPhoto] = useState<string | null>(null);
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
