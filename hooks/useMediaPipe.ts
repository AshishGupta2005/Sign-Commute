"use client";

/**
 * useMediaPipe — Integrates MediaPipe Hands for real-time hand detection.
 *
 * Uses the CDN-loaded MediaPipe library to avoid large bundle sizes.
 * Draws landmarks on a canvas overlay.
 */

import { useRef, useCallback, useEffect, useState } from "react";
import type { HandLandmarks, DetectedHand } from "@/types";
import { useAppStore } from "@/lib/store";
import {
  classifyGesture,
  smoothPrediction,
  createSmoothingBuffer,
  loadTFModel,
} from "@/lib/gesture-classifier";
import { getSignTranslation } from "@/lib/isl-signs";
import { getSpeechSynthesizer } from "@/lib/speech";
import type { TranscriptMessage } from "@/types";

// MediaPipe types (loaded from CDN)
declare global {
  interface Window {
    Hands: new (config: Record<string, unknown>) => MediaPipeHands;
    Camera: new (
      video: HTMLVideoElement,
      config: Record<string, unknown>
    ) => { start: () => void; stop: () => void };
    drawConnectors: (
      ctx: CanvasRenderingContext2D,
      landmarks: HandLandmarks,
      connections: unknown[],
      style: Record<string, unknown>
    ) => void;
    drawLandmarks: (
      ctx: CanvasRenderingContext2D,
      landmarks: HandLandmarks,
      style: Record<string, unknown>
    ) => void;
    HAND_CONNECTIONS: unknown[];
  }
}

interface MediaPipeHands {
  setOptions: (opts: Record<string, unknown>) => void;
  onResults: (cb: (results: MediaPipeResults) => void) => void;
  send: (input: { image: HTMLVideoElement }) => Promise<void>;
  close: () => void;
}

interface MediaPipeResults {
  multiHandLandmarks: HandLandmarks[];
  multiHandedness: Array<{ label: string; score: number }>;
}

interface UseMediaPipeReturn {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isLoaded: boolean;
  startDetection: (video: HTMLVideoElement) => void;
  stopDetection: () => void;
}

const MEDIAPIPE_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240";
const CAMERA_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1675466862";
const DRAWING_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils@0.3.1675466124";

let scriptsLoaded = false;

async function loadMediaPipeScripts(): Promise<void> {
  if (scriptsLoaded || typeof window === "undefined") return;

  const loadScript = (src: string): Promise<void> =>
    new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = src;
      script.crossOrigin = "anonymous";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load: ${src}`));
      document.head.appendChild(script);
    });

  await loadScript(`${DRAWING_CDN}/drawing_utils.js`);
  await loadScript(`${MEDIAPIPE_CDN}/hands.js`);
  await loadScript(`${CAMERA_CDN}/camera_utils.js`);
  scriptsLoaded = true;
}

export function useMediaPipe(videoRef: React.RefObject<HTMLVideoElement | null>): UseMediaPipeReturn {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handsRef = useRef<MediaPipeHands | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const smoothingBuffer = useRef(createSmoothingBuffer(15));
  const lastConfirmedSign = useRef<string | null>(null);
  const stableFrameCount = useRef(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const {
    setDetectedHands,
    setCurrentPrediction,
    setConfirmedSign,
    setFPS,
    setRecognitionStatus,
    addTranscriptMessage,
    settings,
    sessionId,
  } = useAppStore();

  // FPS tracking
  const fpsBuffer = useRef<number[]>([]);
  const lastFrameTime = useRef<number>(0);

  const processResults = useCallback(
    (results: MediaPipeResults) => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Match canvas size to video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Track FPS
      const now = performance.now();
      if (lastFrameTime.current > 0) {
        const dt = now - lastFrameTime.current;
        fpsBuffer.current.push(1000 / dt);
        if (fpsBuffer.current.length > 30) fpsBuffer.current.shift();
        const avgFps =
          fpsBuffer.current.reduce((a, b) => a + b, 0) /
          fpsBuffer.current.length;
        setFPS(Math.round(avgFps));
      }
      lastFrameTime.current = now;

      if (
        !results.multiHandLandmarks ||
        results.multiHandLandmarks.length === 0
      ) {
        setDetectedHands([]);
        setCurrentPrediction(null);
        setRecognitionStatus("idle");
        return;
      }

      setRecognitionStatus("detecting");

      // Draw landmarks on canvas overlay
      if (settings.showLandmarks && window.drawConnectors && window.HAND_CONNECTIONS) {
        results.multiHandLandmarks.forEach((landmarks) => {
          window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, {
            color: "#06b6d4",
            lineWidth: 2,
          });
          window.drawLandmarks(ctx, landmarks, {
            color: "#f97316",
            lineWidth: 1,
            radius: 3,
          });
        });
      }

      // Build detected hands array
      const detectedHands: DetectedHand[] = results.multiHandLandmarks.map(
        (landmarks, i) => ({
          landmarks,
          handedness:
            (results.multiHandedness[i]?.label as "Left" | "Right") ?? "Right",
          score: results.multiHandedness[i]?.score ?? 1,
        })
      );
      setDetectedHands(detectedHands);

      // Classify primary hand
      const primaryLandmarks = results.multiHandLandmarks[0];
      const rawPrediction = classifyGesture(
        primaryLandmarks,
        settings.language,
        now
      );

      if (rawPrediction) {
        setCurrentPrediction(rawPrediction);
      }

      // Smooth predictions for stability
      const smoothed = smoothPrediction(
        smoothingBuffer.current,
        rawPrediction
          ? { sign: rawPrediction.sign, confidence: rawPrediction.confidence }
          : null
      );

      if (
        smoothed &&
        smoothed.stable &&
        smoothed.confidence >= settings.confidenceThreshold
      ) {
        if (smoothed.sign === lastConfirmedSign.current) {
          stableFrameCount.current++;
        } else {
          stableFrameCount.current = 1;
          lastConfirmedSign.current = smoothed.sign;
        }

        // Confirm sign after required stable frames
        if (stableFrameCount.current >= settings.minConfirmFrames) {
          const confirmedPrediction = {
            sign: smoothed.sign,
            confidence: smoothed.confidence,
            timestamp: now,
            language: settings.language,
          };
          setConfirmedSign(confirmedPrediction);
          setRecognitionStatus("recognized");

          // Add to transcript
          const text = getSignTranslation(smoothed.sign, settings.language);
          const msg: TranscriptMessage = {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            sign: smoothed.sign,
            text,
            language: settings.language,
            confidence: smoothed.confidence,
            timestamp: now,
          };
          addTranscriptMessage(msg);

          // Text-to-speech
          if (settings.speechEnabled) {
            const synth = getSpeechSynthesizer();
            synth.speak(text, {
              language: settings.language,
              rate: settings.speechRate,
              pitch: settings.speechPitch,
            });
          }

          // Reset stable frame count to avoid repeated firing
          stableFrameCount.current = -settings.minConfirmFrames * 2;
        }
      } else {
        if (stableFrameCount.current > 0) stableFrameCount.current = 0;
      }
    },
    [
      settings,
      sessionId,
      setDetectedHands,
      setCurrentPrediction,
      setConfirmedSign,
      setFPS,
      setRecognitionStatus,
      addTranscriptMessage,
      videoRef,
    ]
  );

  const startDetection = useCallback(
    async (video: HTMLVideoElement) => {
      try {
        await loadMediaPipeScripts();

        // Load TF.js in parallel (non-blocking)
        loadTFModel().catch(console.warn);

        const hands = new window.Hands({
          locateFile: (file: string) => `${MEDIAPIPE_CDN}/${file}`,
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        hands.onResults(processResults);
        handsRef.current = hands;
        setIsLoaded(true);

        // Use requestAnimationFrame loop for inference
        const runLoop = async () => {
          if (!handsRef.current || !video || video.readyState < 2) {
            animFrameRef.current = requestAnimationFrame(runLoop);
            return;
          }
          try {
            await handsRef.current.send({ image: video });
          } catch {
            // Silently ignore frame errors
          }
          animFrameRef.current = requestAnimationFrame(runLoop);
        };

        animFrameRef.current = requestAnimationFrame(runLoop);
      } catch (err) {
        console.error("[MediaPipe] Load error:", err);
        setIsLoaded(false);
      }
    },
    [processResults]
  );

  const stopDetection = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (handsRef.current) {
      handsRef.current.close();
      handsRef.current = null;
    }
    setIsLoaded(false);
  }, []);

  useEffect(() => {
    return () => stopDetection();
  }, [stopDetection]);

  return { canvasRef, isLoaded, startDetection, stopDetection };
}
