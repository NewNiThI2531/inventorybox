"use client";

import { useEffect, useRef, useState } from "react";

type BarcodeScannerProps = {
  isOpen: boolean;
  title: string;
  description: string;
  unsupportedMessage: string;
  closeLabel: string;
  onClose: () => void;
  onDetected: (barcode: string) => void;
};

type DetectedBarcode = {
  rawValue?: string;
};

type BarcodeDetectorConstructor = new (options?: {
  formats?: string[];
}) => {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>;
};

const barcodeFormats = [
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "code_128",
  "code_39",
  "qr_code",
];

export function BarcodeScanner({
  isOpen,
  title,
  description,
  unsupportedMessage,
  closeLabel,
  onClose,
  onDetected,
}: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    let isActive = true;
    let timer: number | undefined;

    async function startScanner() {
      const BarcodeDetector = (
        window as typeof window & {
          BarcodeDetector?: BarcodeDetectorConstructor;
        }
      ).BarcodeDetector;

      if (!BarcodeDetector) {
        setMessage(unsupportedMessage);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "environment",
          },
          audio: false,
        });

        if (!isActive) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const detector = new BarcodeDetector({ formats: barcodeFormats });

        timer = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) {
            return;
          }

          try {
            const results = await detector.detect(videoRef.current);
            const barcode = results[0]?.rawValue;

            if (barcode) {
              onDetected(barcode);
              onClose();
            }
          } catch {
            setMessage(unsupportedMessage);
          }
        }, 500);
      } catch {
        setMessage(unsupportedMessage);
      }
    }

    void startScanner();

    return () => {
      isActive = false;

      if (timer) {
        window.clearInterval(timer);
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [isOpen, onClose, onDetected, unsupportedMessage]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-end bg-[#0C2C5B]/60 p-0 sm:place-items-center sm:p-6">
      <div className="w-full rounded-t-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5 shadow-xl sm:max-w-lg sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950">{title}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-300 px-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            {closeLabel}
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[var(--app-border)] bg-black">
          <video
            ref={videoRef}
            className="aspect-video w-full object-cover"
            muted
            playsInline
          />
        </div>

        {message ? (
          <div className="mt-3 rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-3 py-2 text-sm font-semibold text-[#9A3F16]">
            {message}
          </div>
        ) : null}
      </div>
    </div>
  );
}
