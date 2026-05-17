import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface DiagnosisFormState {
  imageFile: File | null;
  imagePreview: string | null;
  userDescription: string;
  potSize: string;
  substrate: string;
  location: string;
  climate: string;
}

interface DiagnosisStore {
  // Current diagnosis being viewed
  currentDiagnosisId: number | null;
  setCurrentDiagnosisId: (id: number | null) => void;
  
  // Form state
  formState: DiagnosisFormState;
  setFormState: (state: Partial<DiagnosisFormState>) => void;
  resetFormState: () => void;
  
  // Recent diagnosis IDs (for quick access)
  recentDiagnosisIds: number[];
  addRecentDiagnosisId: (id: number) => void;
  
  // Saved plants (user's collection)
  savedPlantIds: number[];
  savePlant: (id: number) => void;
  unsavePlant: (id: number) => void;
  isPlantSaved: (id: number) => boolean;
}

const defaultFormState: DiagnosisFormState = {
  imageFile: null,
  imagePreview: null,
  userDescription: "",
  potSize: "",
  substrate: "",
  location: "",
  climate: "",
};

export const useDiagnosisStore = create<DiagnosisStore>()(
  persist(
    (set, get) => ({
      currentDiagnosisId: null,
      setCurrentDiagnosisId: (id) => set({ currentDiagnosisId: id }),
      
      formState: defaultFormState,
      setFormState: (newState) =>
        set((state) => ({
          formState: { ...state.formState, ...newState },
        })),
      resetFormState: () => set({ formState: defaultFormState }),
      
      recentDiagnosisIds: [],
      addRecentDiagnosisId: (id) =>
        set((state) => ({
          recentDiagnosisIds: [
            id,
            ...state.recentDiagnosisIds.filter((existingId) => existingId !== id),
          ].slice(0, 10), // Keep only 10 most recent
        })),
      
      savedPlantIds: [],
      savePlant: (id) =>
        set((state) => ({
          savedPlantIds: state.savedPlantIds.includes(id)
            ? state.savedPlantIds
            : [...state.savedPlantIds, id],
        })),
      unsavePlant: (id) =>
        set((state) => ({
          savedPlantIds: state.savedPlantIds.filter(
            (existingId) => existingId !== id
          ),
        })),
      isPlantSaved: (id) => get().savedPlantIds.includes(id),
    }),
    {
      name: "tree-solid-diagnosis",
      storage: createJSONStorage(() => localStorage),
      // Don't persist image file and preview (they're too large)
      partialize: (state) => ({
        currentDiagnosisId: state.currentDiagnosisId,
        recentDiagnosisIds: state.recentDiagnosisIds,
        savedPlantIds: state.savedPlantIds,
        formState: {
          ...state.formState,
          imageFile: null,
          imagePreview: null,
        },
      }),
    }
  )
);
