"use client";

import { useEffect, useCallback } from "react";
import { cn } from "@/utils";
import { useCamera } from "@/hooks/useCamera";
import { useMediaPipe } from "@/hooks/useMediaPipe";
import { useAppStore } from "@/lib/store";

interface CameraFeedProps {
  className?: string;
}

export function CameraFeed({ className }: CameraFeedProps) {
  const { videoRef, startCamera, stopCamera } = useCamera();
  const { canvasRef, isLoaded, startDetection, stopDetection } = useMediaPipe(videoRef);
  const { camera, recognition, settings } = useAppStore();

  const handleStart = useCallback(async () => {
    await startCamera();
  }, [startCamera]);

  // When camera becomes active, start MediaPipe detection
  useEffect(() => {
    if (camera.status === "active" && videoRef.current) {
      startDetection(videoRef.current);
    } else if (camera.status !== "active") {
      stopDetection();
    }
  }, [camera.status, videoRef, startDetection, stopDetection]);

  return (
    <div className={cn("relative rounded-2xl overflow-hidden bg-black", className)}>
      {/* Video element */}
      <video
        ref={videoRef as React.RefObject<HTMLVideoElement>}
        className="w-full h-full object-cover"
        playsInline
        muted
        autoPlay
        aria-label="Camera feed"
      />

      {/* Canvas overlay for landmarks */}
      <canvas
        ref={canvasRef as React.RefObject<HTMLCanvasElement>}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Status overlays */}
      {camera.status === "idle" && (
        <CameraIdleOverlay onStart={handleStart} />
      )}
      {camera.status === "requesting" && (
        <CameraRequestingOverlay />
      )}
      {(camera.status === "error" || camera.status === "denied") && (
        <CameraErrorOverlay error={camera.error} onRetry={handleStart} />
      )}

      {/* FPS counter */}
      {camera.status === "active" && (
        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
          <span className="text-xs font-mono text-emerald-400">
            {recognition.fps} FPS
          </span>
        </div>
      )}

      {/* Model status */}
      {camera.status === "active" && !isLoaded && (
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
          <span className="text-xs font-mono text-yellow-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
            Loading detector...
          </span>
        </div>
      )}

      {isLoaded && camera.status === "active" && (
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Live
          </span>
        </div>
      )}

      {/* Recognition indicator */}
      {recognition.status === "recognized" && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-brand-500/90 backdrop-blur-sm rounded-full px-4 py-1.5 animate-fade-in">
          <span className="text-sm font-mono font-bold text-white">
            ✓ {recognition.confirmedSign?.sign}
          </span>
        </div>
      )}

      {/* Hand count indicator */}
      {recognition.detectedHands.length > 0 && camera.status === "active" && (
        <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
          <span className="text-xs font-mono text-surface-300">
            {recognition.detectedHands.length} hand{recognition.detectedHands.length > 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Stop camera button */}
      {camera.status === "active" && (
        <button
          onClick={stopCamera}
          className="absolute bottom-3 left-3 bg-black/60 hover:bg-red-500/80 backdrop-blur-sm rounded-lg px-2 py-1 transition-colors group"
          aria-label="Stop camera"
        >
          <span className="text-xs font-mono text-surface-400 group-hover:text-white transition-colors">
            Stop
          </span>
        </button>
      )}
    </div>
  );
}

function CameraIdleOverlay({ onStart }: { onStart: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-surface-950/90 backdrop-blur-sm">
      {/* Animated camera icon */}
      <div className="relative">
        <div className="w-24 h-24 rounded-full border-2 border-brand-500/30 flex items-center justify-center animate-pulse-slow">
          <div className="w-16 h-16 rounded-full border border-brand-500/50 flex items-center justify-center">
            <svg className="w-8 h-8 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="text-center">
        <p className="text-surface-200 font-display font-semibold text-lg mb-1">
          Camera Ready
        </p>
        <p className="text-surface-500 text-sm font-mono">
          Allow camera access to start
        </p>
      </div>

      <button
        onClick={onStart}
        className="px-6 py-3 bg-brand-500 hover:bg-brand-400 text-white rounded-xl font-mono font-semibold text-sm transition-all duration-200 shadow-lg shadow-brand-500/30 hover:shadow-brand-400/40 active:scale-95"
        aria-label="Start camera"
      >
        Start Camera
      </button>
    </div>
  );
}

function CameraRequestingOverlay() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-surface-950/90 backdrop-blur-sm">
      <div className="w-16 h-16 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      <p className="text-surface-300 font-mono text-sm">Requesting camera access...</p>
    </div>
  );
}

function CameraErrorOverlay({
  error,
  onRetry,
}: {
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-surface-950/90 backdrop-blur-sm p-6">
      <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
        <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-red-400 font-mono font-semibold text-sm mb-1">Camera Error</p>
        <p className="text-surface-400 text-xs font-mono max-w-[240px] text-center">
          {error ?? "An unknown error occurred"}
        </p>
      </div>
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-surface-800 hover:bg-surface-700 text-surface-200 rounded-lg text-sm font-mono transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}
