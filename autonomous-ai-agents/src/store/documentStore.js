import { create } from 'zustand'

/**
 * Upload pipeline stages:
 *   idle → uploading → analyzing → saving → done | error
 */
export const STAGE = {
  IDLE:      'idle',
  UPLOADING: 'uploading',
  ANALYZING: 'analyzing',
  SAVING:    'saving',
  DONE:      'done',
  ERROR:     'error',
}

export const useDocumentStore = create((set) => ({
  // Persisted documents list (fetched from MongoDB)
  documents: [],

  // Active upload pipeline state
  stage:    STAGE.IDLE,
  progress: 0,          // 0-100 upload byte progress
  error:    null,

  // Actions
  setDocuments: (docs) => set({ documents: docs }),

  addDocument: (doc) =>
    set((s) => ({ documents: [doc, ...s.documents] })),

  removeDocument: (id) =>
    set((s) => ({ documents: s.documents.filter((d) => d.id !== id) })),

  // Pipeline stage transitions
  setStage:    (stage)    => set({ stage, error: null }),
  setProgress: (progress) => set({ progress }),
  setError:    (error)    => set({ stage: STAGE.ERROR, error }),
  reset:       ()         => set({ stage: STAGE.IDLE, progress: 0, error: null }),
}))
