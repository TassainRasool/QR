import type { QRType } from "../types";

export function buildPayload(type: QRType, data: Record<string, string>): string {
  switch (type) {
    case "url": return data.url?.trim() || "";
    case "text": return data.text?.trim() || "";
    case "whatsapp": {
      const phone = (data.phone || "").replace(/[^\d]/g, "");
      const message = data.message ? `?text=${encodeURIComponent(data.message)}` : "";
      return phone ? `https://wa.me/${phone}${message}` : "";
    }
    case "wifi": {
      const escape = (v: string) => v.replace(/[\\;,:""]/g, "\\$&");
      return data.ssid ? `WIFI:T:${data.security || "WPA"};S:${escape(data.ssid)};P:${escape(data.password || "")};H:${data.hidden === "true" ? "true" : "false"};;` : "";
    }
    case "email": {
      const subject = encodeURIComponent(data.subject || "");
      const body = encodeURIComponent(data.body || "");
      return data.email ? `mailto:${data.email}?subject=${subject}&body=${body}` : "";
    }
    case "phone": return data.phone ? `tel:${data.phone.replace(/[^\d+]/g, "")}` : "";
    case "contact": {
      if (!data.name?.trim()) return "";
      return [
        "BEGIN:VCARD", "VERSION:3.0",
        `FN:${data.name}`, data.phone ? `TEL:${data.phone}` : "",
        data.email ? `EMAIL:${data.email}` : "",
        data.organization ? `ORG:${data.organization}` : "",
        "END:VCARD"
      ].filter(Boolean).join("\n");
    }
    case "location": {
      if (!data.latitude || !data.longitude) return "";
      return `https://maps.google.com/?q=${encodeURIComponent(`${data.latitude},${data.longitude}`)}`;
    }
  }
}