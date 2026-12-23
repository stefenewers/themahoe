import "server-only";
import { fieldCodes } from "@/config/property";

/**
 * Resolves `{{TOKENS}}` in guide content on the server.
 *
 * Wi-Fi credentials come from server-side env vars and never live in git:
 *   MAHOE_WIFI_SSID, MAHOE_WIFI_PASSWORD
 * Set HIDE_WIFI_UNTIL_UNLOCKED=true to replace them with a locked placeholder
 * that is filled in client-side from /api/wifi when the guest has a valid
 * `?key=` (MAHOE_GUEST_KEY). Default: visible, matching Touch Stay.
 */
export function wifiGated(): boolean {
  return process.env.HIDE_WIFI_UNTIL_UNLOCKED === "true";
}

export function wifiCredentials() {
  return {
    ssid: process.env.MAHOE_WIFI_SSID || "The Mahoe",
    password: process.env.MAHOE_WIFI_PASSWORD || "",
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Resolve tokens in an HTML string. */
export function resolveHtml(html: string): string {
  const { ssid, password } = wifiCredentials();
  const gated = wifiGated();
  return html.replace(/\{\{\s*([A-Za-z_]+)\s*\}\}/g, (m, code: string) => {
    if (code === "WIFI_SSID") return escapeHtml(ssid);
    if (code === "WIFI_PASSWORD") {
      if (gated) return `<span class="wifi-secret" data-wifi="password">Shared in your check-in message</span>`;
      return password ? escapeHtml(password) : `<span class="wifi-secret">Shared in your check-in message</span>`;
    }
    return code in fieldCodes ? escapeHtml(fieldCodes[code]) : m;
  });
}

/** Resolve tokens in plain text (search index, excerpts). Never exposes a gated password. */
export function resolveText(text: string): string {
  const { ssid, password } = wifiCredentials();
  return text.replace(/\{\{\s*([A-Za-z_]+)\s*\}\}/g, (m, code: string) => {
    if (code === "WIFI_SSID") return ssid;
    if (code === "WIFI_PASSWORD") return !wifiGated() && password ? password : "(shared in your check-in message)";
    return fieldCodes[code] ?? m;
  });
}
