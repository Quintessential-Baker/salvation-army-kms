// supabase/functions/send-push/index.ts — Phone / tablet push notifications (Apple APNs).
//
// Called by the KMS app alongside the notify-alert email function:
//   POST { user_ids: string[], title: string, body: string, data?: { tab?: string } }
// Looks up each user's devices in kms_push_devices and sends the alert through APNs.
//
// Secrets (Supabase dashboard → Edge Functions → Secrets):
//   APNS_KEY_ID        10-character Key ID of the .p8 key from developer.apple.com
//   APNS_TEAM_ID       10-character Apple Developer Team ID
//   APNS_PRIVATE_KEY   full text of the AuthKey_XXXXXXXXXX.p8 file
//   APNS_BUNDLE_ID     the app's bundle ID (capacitor.config.json → appId)
//   APNS_ENV           "development" for Xcode debug builds, "production" for TestFlight / App Store
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
// Android (Firebase Cloud Messaging) devices are skipped until phase 2 adds FCM.

import { createClient } from "npm:@supabase/supabase-js@2";
import { importPKCS8, SignJWT } from "npm:jose@5";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

let cachedJwt = { token: "", at: 0 };
async function apnsJwt(keyId: string, teamId: string, pem: string): Promise<string> {
  // Apple accepts a provider token for up to 60 minutes; refresh every 50.
  if (cachedJwt.token && Date.now() - cachedJwt.at < 50 * 60 * 1000) return cachedJwt.token;
  const key = await importPKCS8(pem.replace(/\\n/g, "\n").trim(), "ES256");
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: keyId })
    .setIssuer(teamId)
    .setIssuedAt()
    .sign(key);
  cachedJwt = { token, at: Date.now() };
  return token;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { user_ids, title, body, data } = await req.json();
    const ids = Array.isArray(user_ids) ? user_ids.map(String).filter(Boolean).slice(0, 100) : [];
    if (!ids.length || !title) return json({ ok: false, error: "Missing user_ids or title" }, 400);

    const keyId = Deno.env.get("APNS_KEY_ID");
    const teamId = Deno.env.get("APNS_TEAM_ID");
    const pem = Deno.env.get("APNS_PRIVATE_KEY");
    const bundleId = Deno.env.get("APNS_BUNDLE_ID");
    if (!keyId || !teamId || !pem || !bundleId) {
      return json({ ok: false, error: "APNs secrets not configured" });
    }
    const host = Deno.env.get("APNS_ENV") === "development"
      ? "https://api.sandbox.push.apple.com"
      : "https://api.push.apple.com";

    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: devices, error } = await sb
      .from("kms_push_devices")
      .select("token, platform")
      .in("user_id", ids);
    if (error) return json({ ok: false, error: error.message }, 500);

    const ios = (devices || []).filter((d) => d.platform === "ios");
    if (!ios.length) return json({ ok: true, sent: 0, note: "No registered iOS devices for these users" });

    const jwt = await apnsJwt(keyId, teamId, pem);
    const payload = JSON.stringify({
      aps: {
        alert: { title: String(title).slice(0, 120), body: String(body || "").slice(0, 400) },
        sound: "default",
      },
      ...(data && typeof data === "object" ? { data } : {}),
    });

    let sent = 0;
    const stale: string[] = [];
    await Promise.all(ios.map(async (d) => {
      const res = await fetch(`${host}/3/device/${d.token}`, {
        method: "POST",
        headers: {
          authorization: `bearer ${jwt}`,
          "apns-topic": bundleId,
          "apns-push-type": "alert",
          "apns-priority": "10",
          "content-type": "application/json",
        },
        body: payload,
      });
      if (res.ok) { sent++; return; }
      const reason = (await res.json().catch(() => ({}))).reason || "";
      if (res.status === 410 || reason === "BadDeviceToken" || reason === "Unregistered") stale.push(d.token);
      else console.warn("APNs error", res.status, reason);
    }));

    if (stale.length) await sb.from("kms_push_devices").delete().in("token", stale);
    return json({ ok: true, sent, removed: stale.length });
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message || e) }, 500);
  }
});
