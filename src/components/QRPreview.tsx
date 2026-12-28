import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import type { QRSettings, CorrectionLevel } from "../types";

interface Props { value: string; settings: QRSettings; onReady?: (qr: QRCodeStyling) => void; }

export default function QRPreview({ value, settings, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const qr = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    qr.current = new QRCodeStyling({
      width: settings.size,
      height: settings.size,
      type: "svg",
      data: value || "https://qr-studio.example",
      margin: settings.margin,
      qrOptions: { errorCorrectionLevel: settings.correction as CorrectionLevel },
      dotsOptions: { color: settings.foreground, type: settings.dotStyle },
      cornersSquareOptions: { color: settings.foreground, type: settings.cornerStyle },
      cornersDotOptions: { color: settings.foreground, type: settings.cornerStyle === "square" ? "square" : "dot" },
      backgroundOptions: { color: settings.background },
      image: settings.logo || undefined,
      imageOptions: { crossOrigin: "anonymous", margin: 5, imageSize: 0.22, hideBackgroundDots: true }
    });
    if (host.current) {
      host.current.innerHTML = "";
      qr.current.append(host.current);
    }
    onReady?.(qr.current);
    return () => { if (host.current) host.current.innerHTML = ""; };
  }, [value, settings, onReady]);

  return <div className="qr-artboard"><div ref={host} aria-label="QR code preview" /></div>;
}