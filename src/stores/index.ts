/**
 * Global Stores Index
 *
 * State management architecture:
 * - URL State: Filter parameters (nuqs) - persists in URL, SSR-friendly
 * - Server State: API data (TanStack Query) - caching, synchronization
 * - Client State: UI interactions (Zustand) - selections, preferences, toasts
 */

// UI Store - Client-only UI state
export {
  useUIStore,
  createUIStore,
  useSelectedCharacters,
  useIsCharacterSelected,
  useSelectionMode,
  useViewPreferences,
  useToasts,
} from './ui-store';

export type {
  Toast,
  SelectedCharacter,
  ViewPreferences,
  UIState,
  UIActions,
  UIStore,
} from './ui-store';
