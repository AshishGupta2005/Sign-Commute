/**
 * SignCommute — Global App Store (Zustand)
 *
 * Manages camera state, recognition state, transcript, and settings.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  AppSettings,
  CameraState,
  RecognitionState,
  SignPrediction,
  TranscriptMessage,
  DetectedHand,
} from "@/types";
import { DEFAULT_SETTINGS } from "@/types";
import { generateSessionId } from "@/utils";

// ─── Camera Slice ─────────────────────────────────────────────────────────────

interface CameraSlice {
  camera: CameraState;
  setCameraStatus: (status: CameraState["status"]) => void;
  setCameraError: (error: string | null) => void;
  setCameraDevice: (deviceId: string | null) => void;
  setAvailableDevices: (devices: MediaDeviceInfo[]) => void;
}

// ─── Recognition Slice ────────────────────────────────────────────────────────

interface RecognitionSlice {
  recognition: RecognitionState;
  setCurrentPrediction: (prediction: SignPrediction | null) => void;
  setConfirmedSign: (sign: SignPrediction | null) => void;
  setDetectedHands: (hands: DetectedHand[]) => void;
  setFPS: (fps: number) => void;
  setIsRecording: (recording: boolean) => void;
  setRecognitionStatus: (status: RecognitionState["status"]) => void;
}

// ─── Transcript Slice ─────────────────────────────────────────────────────────

interface TranscriptSlice {
  transcript: TranscriptMessage[];
  sessionId: string;
  addTranscriptMessage: (msg: TranscriptMessage) => void;
  clearTranscript: () => void;
  newSession: () => void;
}

// ─── Settings Slice ───────────────────────────────────────────────────────────

interface SettingsSlice {
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

// ─── Model Slice ──────────────────────────────────────────────────────────────

interface ModelSlice {
  modelStatus: "idle" | "loading" | "ready" | "error";
  modelProgress: number;
  modelError: string | null;
  setModelStatus: (status: ModelSlice["modelStatus"]) => void;
  setModelProgress: (progress: number) => void;
  setModelError: (error: string | null) => void;
}

// ─── Combined Store ───────────────────────────────────────────────────────────

type AppStore = CameraSlice &
  RecognitionSlice &
  TranscriptSlice &
  SettingsSlice &
  ModelSlice;

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      // Camera
      camera: {
        status: "idle",
        error: null,
        deviceId: null,
        availableDevices: [],
      },
      setCameraStatus: (status) =>
        set((s) => ({ camera: { ...s.camera, status } })),
      setCameraError: (error) =>
        set((s) => ({ camera: { ...s.camera, error } })),
      setCameraDevice: (deviceId) =>
        set((s) => ({ camera: { ...s.camera, deviceId } })),
      setAvailableDevices: (availableDevices) =>
        set((s) => ({ camera: { ...s.camera, availableDevices } })),

      // Recognition
      recognition: {
        status: "idle",
        currentPrediction: null,
        confirmedSign: null,
        detectedHands: [],
        fps: 0,
        isRecording: false,
      },
      setCurrentPrediction: (currentPrediction) =>
        set((s) => ({ recognition: { ...s.recognition, currentPrediction } })),
      setConfirmedSign: (confirmedSign) =>
        set((s) => ({ recognition: { ...s.recognition, confirmedSign } })),
      setDetectedHands: (detectedHands) =>
        set((s) => ({ recognition: { ...s.recognition, detectedHands } })),
      setFPS: (fps) =>
        set((s) => ({ recognition: { ...s.recognition, fps } })),
      setIsRecording: (isRecording) =>
        set((s) => ({ recognition: { ...s.recognition, isRecording } })),
      setRecognitionStatus: (status) =>
        set((s) => ({ recognition: { ...s.recognition, status } })),

      // Transcript
      transcript: [],
      sessionId: generateSessionId(),
      addTranscriptMessage: (msg) =>
        set((s) => ({
          transcript: [...s.transcript.slice(-99), msg], // Keep last 100
        })),
      clearTranscript: () => set({ transcript: [] }),
      newSession: () =>
        set({ sessionId: generateSessionId(), transcript: [] }),

      // Settings
      settings: DEFAULT_SETTINGS,
      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),
      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),

      // Model
      modelStatus: "idle",
      modelProgress: 0,
      modelError: null,
      setModelStatus: (modelStatus) => set({ modelStatus }),
      setModelProgress: (modelProgress) => set({ modelProgress }),
      setModelError: (modelError) => set({ modelError }),
    }),
    {
      name: "signcommute-store",
      storage: createJSONStorage(() => localStorage),
      // Only persist settings, not ephemeral state
      partialize: (state) => ({
        settings: state.settings,
        sessionId: state.sessionId,
      }),
    }
  )
);
