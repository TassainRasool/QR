export type QRType = "url" | "text" | "whatsapp" | "wifi" | "email" | "phone" | "contact" | "location";
export type CorrectionLevel = "L" | "M" | "Q" | "H";

export interface QRSettings {
  foreground: string;
  background: string;
  dotStyle: "square" | "dots" | "rounded" | "classy" | "classy-rounded" | "extra-rounded";
  cornerStyle: "square" | "dot" | "extra-rounded";
  correction: CorrectionLevel;
  size: number;
  margin: number;
  logo: string;
}