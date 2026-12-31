// Exercises the production path of the LiveKit webhook: credentials are set
// and every request carries a real signature. The other webhook tests run
// without credentials, so they skip signature verification entirely.

import { afterAll, beforeAll, describe, expect, it } from "./test-helpers";
import { createHash, randomUUID } from "crypto";
import { PrismaClient } from "@prisma/client";
import { AccessToken } from "livekit-server-sdk";

import { POST as livekitWebhookPOST } from "../app/api/livekit/webhook/route";

const prisma = new PrismaClient();

const callerId = "signed-hook-caller";
const receiverId = "signed-hook-receiver";
const API_KEY = "test-livekit-key";
const API_SECRET = "test-livekit-secret-at-least-32-characters";

const originalKey = process.env.LIVEKIT_API_KEY;
const originalSecret = process.env.LIVEKIT_API_SECRET;

function restoreEnv(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

async function sendJoined(callId: string, identity: string, secret = API_SECRET) {
  const body = JSON.stringify({
    event: "participant_joined",
    id: `EV_${randomUUID()}`,
    room: { name: `call_${callId}` },
    participant: { identity },
  });
  const token = new AccessToken(API_KEY, secret);
  token.sha256 = createHash("sha256").update(body).digest("base64");

  return livekitWebhookPOST(
    new Request("http://localhost/api/livekit/webhook", {
      method: "POST",
      headers: {
        "content-type": "application/webhook+json",
        authorization: await token.toJwt(),
      },
      body,
    })
  );
}

function createAcceptedCall() {
  return prisma.call.create({
    data: {
      callerId,
      receiverId,
      status: "accepted",
      ratePerSecondTokens: 10,
      participants: { create: {} },
    },
  });
}

describe("LiveKit webhook with signed requests", () => {
  beforeAll(async () => {
    process.env.LIVEKIT_API_KEY = API_KEY;
    process.env.LIVEKIT_API_SECRET = API_SECRET;
    for (const id of [callerId, receiverId]) {
      await prisma.user.upsert({ where: { id }, update: {}, create: { id } });
    }
  });

  afterAll(async () => {
    restoreEnv("LIVEKIT_API_KEY", originalKey);
    restoreEnv("LIVEKIT_API_SECRET", originalSecret);
    await prisma.$disconnect();
  });

  it("marks an accepted call connected once both people join", async () => {
    const call = await createAcceptedCall();

    expect((await sendJoined(call.id, `caller:${callerId}`)).status).toBe(200);
    expect((await sendJoined(call.id, `receiver:${receiverId}`)).status).toBe(200);

    const connected = await prisma.call.findUnique({
      where: { id: call.id },
      include: { participants: true },
    });
    expect(connected?.status).toBe("connected");
    expect(connected?.participants?.bothConnectedAt).toBeTruthy();
  });

  it("rejects a request signed with the wrong secret", async () => {
    const call = await createAcceptedCall();

    const res = await sendJoined(
      call.id,
      `caller:${callerId}`,
      "some-other-secret-at-least-32-characters"
    );
    expect(res.status).toBe(401);

    const unchanged = await prisma.call.findUnique({ where: { id: call.id } });
    expect(unchanged?.status).toBe("accepted");
  });
});
