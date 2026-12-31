// ================================
// BuyAMinute — /api/ui routes only act on the logged-in account
// ================================

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "./test-helpers";
import { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";
import {
  createSessionToken,
  resetCookieReaderForTests,
  setCookieReaderForTests,
} from "../lib/auth";
import { POST as upsertPOST } from "../app/api/ui/receiver/profile/upsert/route";
import { GET as profileGET } from "../app/api/ui/receiver/profile/get/route";
import { POST as withdrawPOST } from "../app/api/ui/wallet/withdraw/route";
import { GET as balanceGET } from "../app/api/ui/wallet/balance/route";
import {
  GET as depositAddressGET,
  POST as depositAddressPOST,
} from "../app/api/ui/wallet/deposit-address/route";
import { GET as pingsGET, POST as pingPOST } from "../app/api/ui/availability/ping/route";
import { POST as pingRespondPOST } from "../app/api/ui/availability/ping/respond/route";

const prisma = new PrismaClient();
const ownerId = `owner-${randomUUID()}`;
const otherId = `other-${randomUUID()}`;

type Handler = (req: Request) => Promise<Response>;
const get = (handler: Handler, field: string) => (id?: string) =>
  handler(new Request(`http://localhost/x${id ? `?${field}=${id}` : ""}`));
const post = (handler: Handler, field: string) => (id?: string) =>
  handler(
    new Request("http://localhost/x", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...(id ? { [field]: id } : {}), amountTokens: 500 }),
    })
  );

const routes: Array<[string, string, (id?: string) => Promise<Response>]> = [
  ["save rate and live", "userId", post(upsertPOST, "userId")],
  ["read rate and live", "userId", get(profileGET, "userId")],
  ["withdraw", "userId", post(withdrawPOST, "userId")],
  ["read balance", "userId", get(balanceGET, "userId")],
  ["read deposit address", "userId", get(depositAddressGET, "userId")],
  ["list pings", "receiverId", get(pingsGET, "receiverId")],
  ["send ping", "callerId", post(pingPOST, "callerId")],
  ["answer ping", "userId", post(pingRespondPOST, "userId")],
];

describe("UI routes only act on the logged-in account", () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.INTERNAL_API_KEY;
  let forwarded: Array<{ url: string; body?: string }> = [];

  const loginAs = (userId: string | null) => {
    const value = userId ? createSessionToken(userId) : null;
    setCookieReaderForTests(() => ({
      get: () => (value ? { value } : undefined),
      set: () => {},
    }));
  };

  beforeAll(async () => {
    process.env.INTERNAL_API_KEY = "test-internal-key";
    await prisma.user.createMany({ data: [{ id: ownerId }, { id: otherId }] });
  });

  beforeEach(() => {
    forwarded = [];
    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      forwarded.push({ url: String(url), body: init?.body as string | undefined });
      return Response.json({ ok: true });
    }) as typeof fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    resetCookieReaderForTests();
  });

  afterAll(async () => {
    if (originalKey === undefined) delete process.env.INTERNAL_API_KEY;
    else process.env.INTERNAL_API_KEY = originalKey;
    await prisma.$disconnect();
  });

  for (const [name, field, call] of routes) {
    it(`${name}: refuses with no login`, async () => {
      loginAs(null);
      expect((await call(ownerId)).status).toBe(401);
      expect(forwarded).toHaveLength(0);
    });

    it(`${name}: refuses another user`, async () => {
      loginAs(otherId);
      expect((await call(ownerId)).status).toBe(403);
      expect(forwarded).toHaveLength(0);
    });

    it(`${name}: works for the owner, with or without sending an id`, async () => {
      loginAs(ownerId);
      for (const id of [ownerId, undefined]) {
        forwarded = [];
        expect((await call(id)).status).toBe(200);
        expect(forwarded).toHaveLength(1);
        const { url, body } = forwarded[0];
        const sentId = body
          ? JSON.parse(body)[field]
          : new URL(url).searchParams.get(field);
        expect(sentId).toBe(ownerId);
      }
    });
  }

  it("never lets anyone choose a deposit address", async () => {
    loginAs(ownerId);
    expect((await depositAddressPOST()).status).toBe(410);
    expect(forwarded).toHaveLength(0);
  });
});
