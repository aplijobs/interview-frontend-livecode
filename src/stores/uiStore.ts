import { create } from 'zustand';
import type { Stage } from '../types';

interface UIState {
  draggingId: string | null;
  setDraggingId: (id: string | null) => void;

  // Example of UI-only filters
  filterText: string;
  setFilterText: (text: string) => void;

  // For keyboard nav
  focusedStage: Stage | null;
  setFocusedStage: (s: Stage | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  draggingId: null,
  setDraggingId: (id) => set({ draggingId: id }),

  filterText: '',
  setFilterText: (text) => set({ filterText: text }),

  focusedStage: null,
  setFocusedStage: (s) => set({ focusedStage: s })
}));
