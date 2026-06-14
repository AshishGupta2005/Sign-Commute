// =============================================================================
// SignCommute — Core Types (canonical, all sessions aligned)
// =============================================================================

export type SupportedLanguage = "en" | "hi" | "bn";

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi",   nativeName: "हिन्दी" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
];

// ─── Hand detection ──────────────────────────────────────────────────────────
export type HandLandmark = { x: number; y: number; z: number };
export type HandLandmarks = HandLandmark[];
export type Handedness = "Left" | "Right";

export interface DetectedHand {
  landmarks: HandLandmarks;
  handedness: Handedness;
  score: number;
}

// ─── Recognition ─────────────────────────────────────────────────────────────
export interface SignPrediction {
  sign: string;
  confidence: number;
  timestamp: number;
  language: SupportedLanguage;
}

export interface ISLSign {
  id: string;
  label: string;
  description: string;
  translations: Record<SupportedLanguage, string>;
  category: SignCategory;
}

export type SignCategory = "alphabet" | "number" | "greeting" | "common" | "emotion" | "question";

// ─── Translation history ──────────────────────────────────────────────────────
export interface TranslationEntry {
  id: string;
  user_id: string;
  sign: string;
  text: string;
  language: SupportedLanguage;
  confidence: number;
  created_at: string;
  session_id?: string | null;
}

// ─── Camera ───────────────────────────────────────────────────────────────────
export type CameraStatus = "idle" | "requesting" | "active" | "error" | "denied";

export interface CameraState {
  status: CameraStatus;
  error: string | null;
  deviceId: string | null;
  availableDevices: MediaDeviceInfo[];
}

// ─── Recognition state ────────────────────────────────────────────────────────
export type RecognitionStatus = "idle" | "detecting" | "recognized" | "error";

export interface RecognitionState {
  status: RecognitionStatus;
  currentPrediction: SignPrediction | null;
  confirmedSign: SignPrediction | null;
  detectedHands: DetectedHand[];
  fps: number;
  isRecording: boolean;
}

// ─── User profile ─────────────────────────────────────────────────────────────
export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  preferred_language: SupportedLanguage;
  created_at: string;
  total_translations: number;
}

// ─── App settings ─────────────────────────────────────────────────────────────
export interface AppSettings {
  language: SupportedLanguage;
  speechEnabled: boolean;
  speechRate: number;
  speechPitch: number;
  confidenceThreshold: number;
  showLandmarks: boolean;
  showBoundingBox: boolean;
  highContrastMode: boolean;
  theme: "light" | "dark" | "system";
  cameraDeviceId: string | null;
  minConfirmFrames: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: "en",
  speechEnabled: true,
  speechRate: 1.0,
  speechPitch: 1.0,
  confidenceThreshold: 0.75,
  showLandmarks: true,
  showBoundingBox: true,
  highContrastMode: false,
  theme: "system",
  cameraDeviceId: null,
  minConfirmFrames: 10,
};

// ─── Model ───────────────────────────────────────────────────────────────────
export type ModelStatus = "idle" | "loading" | "ready" | "error";

// ─── Transcript ───────────────────────────────────────────────────────────────
export interface TranscriptMessage {
  id: string;
  sign: string;
  text: string;
  language: SupportedLanguage;
  confidence: number;
  timestamp: number;
}

// ─── Supabase Database schema ─────────────────────────────────────────────────
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          preferred_language: SupportedLanguage;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      translations: {
        Row: {
          id: string;
          user_id: string;
          sign: string;
          text: string;
          language: SupportedLanguage;
          confidence: number;
          session_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["translations"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["translations"]["Insert"]>;
      };
      sessions: {
        Row: {
          id: string;
          user_id: string;
          started_at: string;
          ended_at: string | null;
          total_signs: number;
          accuracy_avg: number;
          language: SupportedLanguage;
        };
        Insert: Omit<Database["public"]["Tables"]["sessions"]["Row"], "id" | "started_at">;
        Update: Partial<Database["public"]["Tables"]["sessions"]["Insert"]>;
      };
      analytics: {
        Row: {
          id: string;
          user_id: string;
          event: string;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["analytics"]["Row"], "id" | "created_at">;
        Update: never;
      };
    };
  };
}
