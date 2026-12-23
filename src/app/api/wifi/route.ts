import { connection, type NextRequest } from "next/server";
import { wifiCredentials, wifiGated } from "@/lib/tokens";

/**
 * Phase-2-ready hook for gating Wi-Fi details behind a guest link.
 * Active only when HIDE_WIFI_UNTIL_UNLOCKED=true: the guide then shows a
 * placeholder, and a guest opening themahoe.com/?key=<MAHOE_GUEST_KEY>
 * gets the password from here. Later this can validate per-booking tokens.
 */
export async function GET(request: NextRequest) {
  await connection();
  const noStore = { "Cache-Control": "no-store" };

  if (!wifiGated()) return Response.json({ error: "not gated" }, { status: 404, headers: noStore });

  const expected = process.env.MAHOE_GUEST_KEY;
  const key = request.nextUrl.searchParams.get("key");
  if (!expected || !key || key !== expected) return Response.json({ error: "invalid key" }, { status: 403, headers: noStore });

  const { ssid, password } = wifiCredentials();
  return Response.json({ ssid, password }, { headers: noStore });
}
