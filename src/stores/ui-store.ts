/**
 * Global UI State Store
 *
 * Manages client-only UI state using Zustand:
 * - Selected characters for comparison/bookmarking
 * - UI panel visibility (sidebar, modals)
 * - Toast notifications
 * - View preferences
 *
 * NOTE: Filter state stays in URL (nuqs), server data in React Query.
 * This store is strictly for lightweight client-only interactions.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';

import type { Character } from '@/features/characters/types';

// ============================================
// Types
// ============================================

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

export interface SelectedCharacter {
  id: number;
  name: string;
  image: string;
  status: Character['status'];
  species: string;
}

export interface ViewPreferences {
  gridColumns: 2 | 3 | 4;
  showStatusColors: boolean;
  compactMode: boolean;
}

export interface UIState {
  // Selected Characters (for comparison/bookmarking)
  selectedCharacters: Map<number, SelectedCharacter>;
  isSelectionMode: boolean;
  comparisonPanelOpen: boolean;

  // UI Panels
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;

  // Toast Notifications
  toasts: Toast[];

  // View Preferences
  preferences: ViewPreferences;

  // Recently Viewed (session only)
  recentlyViewed: number[];
}

export interface UIActions {
  // Selection Actions
  toggleCharacterSelection: (character: Character) => void;
  selectCharacter: (character: Character) => void;
  deselectCharacter: (id: number) => void;
  clearSelection: () => void;
  isSelected: (id: number) => boolean;
  getSelectedCount: () => number;
  getSelectedList: () => SelectedCharacter[];
  setSelectionMode: (active: boolean) => void;
  toggleComparisonPanel: () => void;
  setComparisonPanelOpen: (open: boolean) => void;

  // Panel Actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;

  // Toast Actions
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  // Preference Actions
  setGridColumns: (cols: 2 | 3 | 4) => void;
  toggleStatusColors: () => void;
  toggleCompactMode: () => void;

  // Recently Viewed
  addRecentlyViewed: (id: number) => void;
  clearRecentlyViewed: () => void;
}

export type UIStore = UIState & UIActions;

// ============================================
// Helpers
// ============================================

function createToast(toast: Omit<Toast, 'id'>): Toast {
  return {
    ...toast,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  };
}

function characterToSelected(char: Character): SelectedCharacter {
  return {
    id: char.id,
    name: char.name,
    image: char.image,
    status: char.status,
    species: char.species,
  };
}

// ============================================
// Store Factory (for testing)
// ============================================

export function createUIStore() {
  return create<UIStore>()(
    persist(
      (set, get) => ({
        // Initial State
        selectedCharacters: new Map(),
        isSelectionMode: false,
        comparisonPanelOpen: false,
        sidebarOpen: false,
        mobileMenuOpen: false,
        toasts: [],
        preferences: {
          gridColumns: 4,
          showStatusColors: true,
          compactMode: false,
        },
        recentlyViewed: [],

        // ============================================
        // Selection Actions
        // ============================================

        toggleCharacterSelection: (character) => {
          set((state) => {
            const newMap = new Map(state.selectedCharacters);
            if (newMap.has(character.id)) {
              newMap.delete(character.id);
            } else if (newMap.size < 10) {
              newMap.set(character.id, characterToSelected(character));
            }
            return { selectedCharacters: newMap };
          });
        },

        selectCharacter: (character) => {
          set((state) => {
            if (state.selectedCharacters.size >= 10) return state;
            const newMap = new Map(state.selectedCharacters);
            newMap.set(character.id, characterToSelected(character));
            return { selectedCharacters: newMap };
          });
        },

        deselectCharacter: (id) => {
          set((state) => {
            const newMap = new Map(state.selectedCharacters);
            newMap.delete(id);
            return { selectedCharacters: newMap };
          });
        },

        clearSelection: () => {
          set({ selectedCharacters: new Map(), isSelectionMode: false });
        },

        isSelected: (id) => get().selectedCharacters.has(id),

        getSelectedCount: () => get().selectedCharacters.size,

        getSelectedList: () => [...get().selectedCharacters.values()],

        setSelectionMode: (active) => set({ isSelectionMode: active }),

        toggleComparisonPanel: () =>
          set((state) => ({ comparisonPanelOpen: !state.comparisonPanelOpen })),

        setComparisonPanelOpen: (open) => set({ comparisonPanelOpen: open }),

        // ============================================
        // Panel Actions
        // ============================================

        toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

        setSidebarOpen: (open) => set({ sidebarOpen: open }),

        toggleMobileMenu: () => set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

        setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),

        // ============================================
        // Toast Actions
        // ============================================

        addToast: (toast) => {
          const newToast = createToast(toast);
          set((state) => ({ toasts: [...state.toasts, newToast] }));

          // Auto-remove after duration
          if (toast.duration !== 0) {
            const duration = toast.duration ?? 5000;
            setTimeout(() => {
              get().removeToast(newToast.id);
            }, duration);
          }
        },

        removeToast: (id) => {
          set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
          }));
        },

        clearToasts: () => set({ toasts: [] }),

        // ============================================
        // Preference Actions
        // ============================================

        setGridColumns: (cols) =>
          set((state) => ({
            preferences: { ...state.preferences, gridColumns: cols },
          })),

        toggleStatusColors: () =>
          set((state) => ({
            preferences: {
              ...state.preferences,
              showStatusColors: !state.preferences.showStatusColors,
            },
          })),

        toggleCompactMode: () =>
          set((state) => ({
            preferences: {
              ...state.preferences,
              compactMode: !state.preferences.compactMode,
            },
          })),

        // ============================================
        // Recently Viewed
        // ============================================

        addRecentlyViewed: (id) => {
          set((state) => {
            const filtered = state.recentlyViewed.filter((r) => r !== id);
            return { recentlyViewed: [id, ...filtered].slice(0, 20) };
          });
        },

        clearRecentlyViewed: () => set({ recentlyViewed: [] }),
      }),
      {
        name: 'rick-morty-ui-storage',
        storage: createJSONStorage(() => localStorage),
        // Only persist these fields
        partialize: (state) => ({
          selectedCharacters: [...state.selectedCharacters.entries()],
          preferences: state.preferences,
        }),
        // Rehydrate Map from array
        onRehydrateStorage: () => (state) => {
          if (state?.selectedCharacters) {
            state.selectedCharacters = new Map(state.selectedCharacters);
          }
        },
      }
    )
  );
}

// ============================================
// Singleton Store Instance
// ============================================

export const useUIStore = createUIStore();

// ============================================
// Selector Hooks (for performance)
// All selectors use shallow equality to prevent infinite loops
// ============================================

/**
 * Get selected characters list as array
 * Uses useShallow to prevent infinite loops from new array references
 */
export function useSelectedCharacters(): SelectedCharacter[] {
  return useUIStore(useShallow((state) => [...state.selectedCharacters.values()]));
}

/**
 * Check if a character is selected
 * Returns a primitive boolean (stable reference)
 */
export function useIsCharacterSelected(id: number): boolean {
  return useUIStore((state) => state.selectedCharacters.has(id));
}

/**
 * Get selection mode state
 * Returns a primitive boolean (stable reference)
 */
export function useSelectionMode(): boolean {
  return useUIStore((state) => state.isSelectionMode);
}

/**
 * Get view preferences
 * Uses useShallow to prevent infinite loops from new object references
 */
export function useViewPreferences(): ViewPreferences {
  return useUIStore(useShallow((state) => state.preferences));
}

/**
 * Get toasts list
 * Uses useShallow to prevent infinite loops from new array references
 */
export function useToasts(): Toast[] {
  return useUIStore(useShallow((state) => state.toasts));
}

/**
 * Get selected characters count
 * Returns a primitive number (stable reference)
 */
export function useSelectedCount(): number {
  return useUIStore((state) => state.selectedCharacters.size);
}
