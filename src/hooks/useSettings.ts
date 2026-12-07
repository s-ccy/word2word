import { useCallback, useEffect, useState } from 'react';
import { loadSettings, saveSettings } from '../services/storageService.js';
import type { Settings } from '../types.js';

export type SettingsPatch = Partial<Settings> | ((previous: Settings) => Partial<Settings>);
export type UpdateSettings = (patch: SettingsPatch) => void;

export function useSettings(): [Settings, UpdateSettings] {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateSettings = useCallback<UpdateSettings>((patch) => {
    setSettings((previous) => ({
      ...previous,
      ...(typeof patch === 'function' ? patch(previous) : patch),
    }));
  }, []);

  return [settings, updateSettings];
}
