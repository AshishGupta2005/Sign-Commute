"use client";

/**
 * useCamera — Manages webcam stream lifecycle.
 * Handles permissions, device selection, and stream cleanup.
 */

import { useRef, useCallback, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { getVideoDevices } from "@/utils";

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  startCamera: (deviceId?: string) => Promise<void>;
  stopCamera: () => void;
  switchCamera: (deviceId: string) => Promise<void>;
}

export function useCamera(): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const {
    setCameraStatus,
    setCameraError,
    setCameraDevice,
    setAvailableDevices,
    settings,
  } = useAppStore();

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStatus("idle");
  }, [setCameraStatus]);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      setCameraStatus("requesting");
      setCameraError(null);

      try {
        // Get available devices first
        const devices = await getVideoDevices();
        setAvailableDevices(devices);

        const constraints: MediaStreamConstraints = {
          video: {
            deviceId: deviceId
              ? { exact: deviceId }
              : settings.cameraDeviceId
              ? { exact: settings.cameraDeviceId }
              : undefined,
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
            frameRate: { ideal: 30, max: 60 },
          },
          audio: false,
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        // Record which device we're using
        const track = stream.getVideoTracks()[0];
        const trackDeviceId = track.getSettings().deviceId;
        if (trackDeviceId) setCameraDevice(trackDeviceId);

        setCameraStatus("active");
      } catch (err) {
        const error = err as Error;
        const isDenied =
          error.name === "NotAllowedError" ||
          error.name === "PermissionDeniedError";

        setCameraStatus(isDenied ? "denied" : "error");
        setCameraError(
          isDenied
            ? "Camera access was denied. Please allow camera permissions and try again."
            : `Camera error: ${error.message}`
        );
      }
    },
    [setCameraStatus, setCameraError, setCameraDevice, setAvailableDevices, settings.cameraDeviceId]
  );

  const switchCamera = useCallback(
    async (deviceId: string) => {
      stopCamera();
      await startCamera(deviceId);
    },
    [stopCamera, startCamera]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return { videoRef, startCamera, stopCamera, switchCamera };
}
