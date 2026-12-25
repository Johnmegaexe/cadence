import { useCallback, useState } from 'react';
import {
  AVATAR_ACCENTS,
  DEFAULT_AVATAR_ACCENT,
  type AvatarAccentId,
} from '../types/domain';

const STORAGE_KEY = 'cadence-avatar-accent';

function readStoredAccent(): AvatarAccentId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && AVATAR_ACCENTS.some((accent) => accent.id === stored)) {
      return stored as AvatarAccentId;
    }
  } catch {
    // storage unavailable (private mode / embedded webview)
  }
  return DEFAULT_AVATAR_ACCENT;
}

/** Device-local avatar colour preference. */
export function useAvatarAccent(): [AvatarAccentId, (next: AvatarAccentId) => void] {
  const [accent, setAccentState] = useState<AvatarAccentId>(readStoredAccent);

  const setAccent = useCallback((next: AvatarAccentId) => {
    setAccentState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  return [accent, setAccent];
}
