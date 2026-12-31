import { requireSelf } from "@/lib/auth";
import { callProtectedApi } from "@/lib/internalCall";
import { getClientIp, rateLimitOrPass } from "@/lib/ratelimit";
import { jsonError } from "@/lib/api/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = await rateLimitOrPass({ key: `ui:wallet:deposit-address:ip:${ip}` });
  if (!rl.ok) {
    return jsonError("Too Many Requests", 429, "rate_limited", {
      retryAfterSeconds: rl.retryAfterSeconds ?? 1,
    });
  }

  const url = new URL(req.url);
  const auth = await requireSelf(url.searchParams.get("userId"));
  if (!auth.ok) return auth.response;
  const userId = auth.user.id;

  const res = await callProtectedApi(
    `/api/wallet/deposit-address?userId=${encodeURIComponent(userId)}`,
    { method: "GET" },
    { baseUrl: url.origin }
  );

  return new Response(await res.text(), {
    status: res.status,
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/json",
    },
  });
}

/**
 * Addresses are derived on the server. Letting anyone choose one, even for their
 * own account, would credit them for other people's deposits to that address.
 */
export async function POST() {
  return jsonError(
    "Deposit addresses are assigned automatically.",
    410,
    "DEPRECATED_ENDPOINT"
  );
}
