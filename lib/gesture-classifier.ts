/**
 * SignCommute — Hand Gesture Classifier
 *
 * Two-stage recognition pipeline:
 * 1. Feature extraction from 21 MediaPipe landmarks
 * 2. Rule-based classifier (works immediately, no model download)
 *    + TensorFlow.js neural network (loaded lazily for higher accuracy)
 *
 * All inference runs entirely in the browser — no server needed.
 */

import type { HandLandmarks, SignPrediction, SupportedLanguage } from "@/types";
import { getSignTranslation } from "./isl-signs";

// ─── Feature Extraction ──────────────────────────────────────────────────────

export interface HandFeatures {
  /** Normalized landmark positions (0-1) relative to wrist */
  normalized: number[];
  /** Finger extension states [thumb, index, middle, ring, pinky] */
  fingerStates: boolean[];
  /** Angles between finger joints */
  jointAngles: number[];
  /** Raw landmark array flattened to 63 values */
  raw: number[];
}

const FINGER_TIPS = [4, 8, 12, 16, 20];
const FINGER_PIPS = [3, 7, 11, 15, 19];
const FINGER_MCPS = [2, 6, 10, 14, 18];

/**
 * Extracts a feature vector from 21 hand landmarks.
 * Output is normalized and translation-invariant.
 */
export function extractFeatures(landmarks: HandLandmarks): HandFeatures {
  const wrist = landmarks[0];

  // Normalize to wrist-relative coordinates
  const normalized = landmarks.flatMap((lm) => [
    lm.x - wrist.x,
    lm.y - wrist.y,
    lm.z - wrist.z,
  ]);

  // Scale by hand size (wrist-to-middle-mcp distance)
  const handSize = distance3D(wrist, landmarks[9]);
  const scaledNorm = normalized.map((v) => v / (handSize || 1));

  // Finger extension states
  const fingerStates = detectFingerExtensions(landmarks);

  // Joint angles
  const jointAngles = computeJointAngles(landmarks);

  // Raw flat array for neural network input
  const raw = landmarks.flatMap((lm) => [lm.x, lm.y, lm.z]);

  return {
    normalized: scaledNorm,
    fingerStates,
    jointAngles,
    raw,
  };
}

function distance3D(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number }
): number {
  return Math.sqrt(
    Math.pow(a.x - b.x, 2) +
      Math.pow(a.y - b.y, 2) +
      Math.pow(a.z - b.z, 2)
  );
}

function detectFingerExtensions(landmarks: HandLandmarks): boolean[] {
  const wrist = landmarks[0];
  const results: boolean[] = [];

  for (let i = 0; i < 5; i++) {
    const tip = landmarks[FINGER_TIPS[i]];
    const pip = landmarks[FINGER_PIPS[i]];
    const mcp = landmarks[FINGER_MCPS[i]];

    if (i === 0) {
      // Thumb: compare tip x to mcp x (hand orientation dependent)
      results.push(distance3D(tip, wrist) > distance3D(mcp, wrist) * 1.2);
    } else {
      // Other fingers: tip should be higher (lower y) than pip
      results.push(tip.y < pip.y);
    }
  }

  return results;
}

function computeJointAngles(landmarks: HandLandmarks): number[] {
  const angles: number[] = [];

  // Compute angle at each PIP joint
  for (let i = 0; i < 5; i++) {
    const mcp = landmarks[FINGER_MCPS[i]];
    const pip = landmarks[FINGER_PIPS[i]];
    const tip = landmarks[FINGER_TIPS[i]];

    const v1 = { x: mcp.x - pip.x, y: mcp.y - pip.y, z: mcp.z - pip.z };
    const v2 = { x: tip.x - pip.x, y: tip.y - pip.y, z: tip.z - pip.z };

    const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
    const mag1 = Math.sqrt(v1.x ** 2 + v1.y ** 2 + v1.z ** 2);
    const mag2 = Math.sqrt(v2.x ** 2 + v2.y ** 2 + v2.z ** 2);

    const cos = dot / (mag1 * mag2 + 1e-8);
    angles.push(Math.acos(Math.max(-1, Math.min(1, cos))));
  }

  return angles;
}

// ─── Rule-Based Classifier ───────────────────────────────────────────────────

interface RuleClassification {
  sign: string;
  confidence: number;
}

/**
 * Fast rule-based classifier using finger extension states.
 * Works without any model download.
 */
export function ruleBasedClassify(
  features: HandFeatures
): RuleClassification | null {
  const [thumb, index, middle, ring, pinky] = features.fingerStates;
  const [, indexAngle, middleAngle, ringAngle, pinkyAngle] =
    features.jointAngles;

  const allOpen = thumb && index && middle && ring && pinky;
  const allClosed = !thumb && !index && !middle && !ring && !pinky;
  const thumbOnly = thumb && !index && !middle && !ring && !pinky;

  // HELLO — open palm
  if (allOpen) return { sign: "HELLO", confidence: 0.82 };

  // YES — closed fist
  if (allClosed) return { sign: "YES", confidence: 0.78 };

  // I_LOVE_YOU — pinky + index + thumb
  if (thumb && index && !middle && !ring && pinky)
    return { sign: "I_LOVE_YOU", confidence: 0.88 };

  // V / Peace — index + middle up
  if (!thumb && index && middle && !ring && !pinky)
    return { sign: "V", confidence: 0.85 };

  // L — thumb + index only
  if (thumb && index && !middle && !ring && !pinky)
    return { sign: "L", confidence: 0.83 };

  // Y — thumb + pinky
  if (thumb && !index && !middle && !ring && pinky)
    return { sign: "Y", confidence: 0.85 };

  // D — index only (no thumb)
  if (!thumb && index && !middle && !ring && !pinky)
    return { sign: "D", confidence: 0.80 };

  // I — pinky only
  if (!thumb && !index && !middle && !ring && pinky)
    return { sign: "I", confidence: 0.82 };

  // W — index + middle + ring
  if (!thumb && index && middle && ring && !pinky)
    return { sign: "W", confidence: 0.80 };

  // B — all fingers except thumb
  if (!thumb && index && middle && ring && pinky)
    return { sign: "B", confidence: 0.79 };

  // O — all curved (low angles)
  if (
    indexAngle < 0.8 &&
    middleAngle < 0.8 &&
    ringAngle < 0.8 &&
    pinkyAngle < 0.8
  )
    return { sign: "O", confidence: 0.75 };

  // THANK_YOU — flat hand (all straight, no pinky)
  if (thumb && index && middle && ring && !pinky)
    return { sign: "THANK_YOU", confidence: 0.72 };

  // Thumb only
  if (thumbOnly) return { sign: "GOOD", confidence: 0.78 };

  // U — index + middle close together
  if (!thumb && index && middle && !ring && !pinky && middleAngle < 0.4)
    return { sign: "U", confidence: 0.77 };

  return null;
}

// ─── TensorFlow.js Neural Classifier ────────────────────────────────────────

let tfModel: { predict: (input: number[]) => { sign: string; confidence: number } | null } | null = null;
let modelLoading = false;

const SIGN_LABELS = [
  "A","B","C","D","E","F","G","H","I","J","K","L","M",
  "N","O","P","Q","R","S","T","U","V","W","X","Y","Z",
  "HELLO","THANK_YOU","YES","NO","PLEASE","SORRY","HELP",
  "WATER","FOOD","GOOD","BAD","I_LOVE_YOU",
];

/**
 * Lazily loads the TensorFlow.js model.
 * Falls back gracefully if model is unavailable.
 */
export async function loadTFModel(): Promise<boolean> {
  if (tfModel) return true;
  if (modelLoading) return false;
  modelLoading = true;

  try {
    const tf = await import("@tensorflow/tfjs");
    await import("@tensorflow/tfjs-backend-webgl");
    await tf.ready();

    // Try to load a custom trained model from /public/models/
    // If not available, we create a simple heuristic wrapper
    try {
      const model = await tf.loadLayersModel("/models/isl_model/model.json");

      tfModel = {
        predict(input: number[]): { sign: string; confidence: number } | null {
          const tensor = tf.tensor2d([input], [1, input.length]);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const raw = (model as any).predict(tensor);
          const scores = Array.from(raw.dataSync() as Float32Array) as number[];
          tensor.dispose();
          raw.dispose();

          const maxIdx = scores.indexOf(Math.max(...scores));
          const confidence = scores[maxIdx] as number;

          if (confidence < 0.5) return null;
          return { sign: SIGN_LABELS[maxIdx] ?? "UNKNOWN", confidence };
        },
      };

      console.log("[SignCommute] TF.js model loaded successfully");
      return true;
    } catch {
      // Model file not found — use enhanced rule-based classifier
      console.log("[SignCommute] Using rule-based classifier (no model file)");
      tfModel = null;
      return false;
    }
  } catch (err) {
    console.error("[SignCommute] TF.js load error:", err);
    modelLoading = false;
    return false;
  }
}

// ─── Main Classification Pipeline ────────────────────────────────────────────

/**
 * Main classification function.
 * Tries TF.js model first, falls back to rule-based.
 */
export function classifyGesture(
  landmarks: HandLandmarks,
  language: SupportedLanguage,
  timestamp?: number
): SignPrediction | null {
  if (landmarks.length !== 21) return null;

  const features = extractFeatures(landmarks);

  let result: { sign: string; confidence: number } | null = null;

  // Try TF.js model (if loaded)
  if (tfModel) {
    result = tfModel.predict(features.raw);
  }

  // Fall back to rule-based
  if (!result) {
    result = ruleBasedClassify(features);
  }

  if (!result) return null;

  return {
    sign: result.sign,
    confidence: result.confidence,
    timestamp: timestamp ?? Date.now(),
    language,
  };
}

// ─── Temporal Smoothing ───────────────────────────────────────────────────────

interface SmoothingBuffer {
  predictions: Array<{ sign: string; confidence: number }>;
  maxSize: number;
}

export function createSmoothingBuffer(maxSize = 15): SmoothingBuffer {
  return { predictions: [], maxSize };
}

/**
 * Adds a prediction to the buffer and returns the smoothed result.
 * Uses majority voting with confidence weighting.
 */
export function smoothPrediction(
  buffer: SmoothingBuffer,
  prediction: { sign: string; confidence: number } | null
): { sign: string; confidence: number; stable: boolean } | null {
  if (prediction) {
    buffer.predictions.push(prediction);
    if (buffer.predictions.length > buffer.maxSize) {
      buffer.predictions.shift();
    }
  }

  if (buffer.predictions.length < 3) return null;

  // Count votes for each sign
  const votes: Record<string, { count: number; totalConf: number }> = {};
  for (const p of buffer.predictions) {
    if (!votes[p.sign]) votes[p.sign] = { count: 0, totalConf: 0 };
    votes[p.sign].count++;
    votes[p.sign].totalConf += p.confidence;
  }

  // Find winner
  let topSign = "";
  let topScore = 0;
  for (const [sign, { count, totalConf }] of Object.entries(votes)) {
    const score = count * (totalConf / count);
    if (score > topScore) {
      topScore = score;
      topSign = sign;
    }
  }

  if (!topSign) return null;

  const winner = votes[topSign];
  const confidence = winner.totalConf / winner.count;
  const stability = winner.count / buffer.predictions.length;
  const stable = stability >= 0.6;

  return { sign: topSign, confidence, stable };
}
