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
  /** All profile photo slots (PHOTO_SLOTS); slot 0 is the main photo (= photo). Memory only. */
  photos: (string | null)[];
  setPhotoAt: (index: number, src: string | null) => void;
  /** Move a slot's photo into the main slot (the old main takes its place). */
  makeMain: (index: number) => void;
  preset: PolishPreset;
  setPreset: (p: PolishPreset) => void;
  restartOnboarding: () => void;
}

export const PHOTO_SLOTS = 4;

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
  const [photos, setPhotos] = useState<(string | null)[]>(() => Array(PHOTO_SLOTS).fill(null));
  const photo = photos[0];
  const setPhotoAt = useCallback((index: number, src: string | null) => {
    setPhotos((prev) => prev.map((p, i) => (i === index ? src : p)));
  }, []);
  const setPhoto = useCallback((src: string | null) => setPhotoAt(0, src), [setPhotoAt]);
  const makeMain = useCallback((index: number) => {
    setPhotos((prev) => {
      if (!index || !prev[index]) return prev;
      const next = [...prev];
      [next[0], next[index]] = [next[index], next[0]];
      return next;
    });
  }, []);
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
      value={{ stage, setStage, onboarded, completeOnboarding, name, setName, photo, setPhoto, photos, setPhotoAt, makeMain, preset, setPreset, restartOnboarding }}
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
