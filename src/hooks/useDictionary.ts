import { useCallback, useEffect, useState } from 'react';
import { clearPathfindingCaches } from '../services/pathfindingService.js';
import { getDictionaryState, loadDictionary, subscribeToDictionary } from '../services/dictionaryService.js';
import type { DictionaryState } from '../services/dictionaryService.js';
import type { DictionaryKey } from '../services/dictionaryCatalog.js';

export type DictionaryView = DictionaryState & { retry: () => void };

export function useDictionary(key: DictionaryKey): DictionaryView {
  const [state, setState] = useState<DictionaryState>(getDictionaryState);

  useEffect(() => {
    const unsubscribe = subscribeToDictionary(setState);
    setState(getDictionaryState());
    return unsubscribe;
  }, []);

  useEffect(() => {
    // Words and path caches belong to one dictionary, so they are cleared when the choice changes.
    clearPathfindingCaches();
    // Load failures are stored in the dictionary state and shown by LoadingScreen.
    loadDictionary({ key }).catch(() => {});
  }, [key]);

  const retry = useCallback(() => {
    loadDictionary({ key }).catch(() => {});
  }, [key]);

  return { ...state, retry };
}
