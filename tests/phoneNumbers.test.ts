// ================================
// BuyAMinute — In-app phone numbers
// ================================

import { afterAll, beforeAll, describe, expect, it } from "./test-helpers";
import { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";
import { resetCookieReaderForTests, setCookieReaderForTests } from "../lib/auth";
import { requestCall } from "../lib/api/calls";
import { formatPhoneNumber, parsePhoneNumber } from "../lib/phoneNumber";
import { POST as signupPOST } from "../app/api/auth/signup/route";
import { GET as profileGET } from "../app/api/profile/route";
import { GET as browseGET } from "../app/api/browse/route";

const prisma = new PrismaClient();
const lookup = (handle: string) =>
  profileGET(new Request(`http://localhost/api/profile?username=${encodeURIComponent(handle)}`));

describe("In-app phone numbers", () => {
  const receiverId = `receiver-${randomUUID()}`;
  const callerId = `caller-${randomUUID()}`;
  let number = "";

  beforeAll(async () => {
    setCookieReaderForTests(() => ({ get: () => undefined, set: () => {} }));
    await prisma.user.create({ data: { id: callerId } });
    const receiver = await prisma.user.create({
      data: { id: receiverId, name: `Host ${receiverId}`, lastSeenAt: new Date() },
    });
    number = receiver.phoneNumber;
    await prisma.receiverProfile.create({
      data: { userId: receiverId, ratePerSecondTokens: 2, isAvailable: true },
    });
  });

  afterAll(async () => {
    resetCookieReaderForTests();
    await prisma.$disconnect();
  });

  it("parses dialled numbers and leaves usernames alone", () => {
    expect(parsePhoneNumber(" 123-456 789 ")).toBe("123456789");
    expect(parsePhoneNumber("12345678")).toBeNull();
    expect(parsePhoneNumber("1234567890")).toBeNull();
    expect(parsePhoneNumber("user123456789")).toBeNull();
    expect(formatPhoneNumber("123456789")).toBe("123 456 789");
  });

  it("gives new sign-ups a unique 9-digit number", async () => {
    const numbers = new Set<string>();
    for (let i = 0; i < 3; i += 1) {
      const res = await signupPOST(
        new Request("http://localhost/api/auth/signup", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: "Same Name",
            email: `${randomUUID()}@test.dev`,
            password: "secret123",
          }),
        })
      );
      expect(res.status).toBe(200);
      const { user } = await res.json();
      expect(/^[1-9]\d{8}$/.test(user.phoneNumber)).toBe(true);
      numbers.add(user.phoneNumber);
    }
    expect(numbers.size).toBe(3);
  });

  it("refuses duplicate and malformed numbers", async () => {
    await expect(prisma.user.create({ data: { phoneNumber: number } })).rejects.toThrow();
    await expect(prisma.user.create({ data: { phoneNumber: "12345" } })).rejects.toThrow();
  });

  it("finds a profile by number and lists numbers in Browse", async () => {
    const res = await lookup(formatPhoneNumber(number));
    expect(res.status).toBe(200);
    const { profile } = await res.json();
    expect(profile.id).toBe(receiverId);
    expect(profile.phoneNumber).toBe(number);

    const browse = await (await browseGET()).json();
    const listed = browse.profiles.find((p: { id: string }) => p.id === receiverId);
    expect(listed.phoneNumber).toBe(number);
  });

  it("never matches a display name that looks like a number", async () => {
    const unused = number === "987654321" ? "987654322" : "987654321";
    const impostor = await prisma.user.create({ data: { name: unused } });
    await prisma.receiverProfile.create({
      data: { userId: impostor.id, ratePerSecondTokens: 2, isAvailable: true },
    });
    expect((await lookup(unused)).status).toBe(404);
  });

  it("reaches a live user by number, and not one who is offline", async () => {
    // The caller has no funds, so "insufficient" means the live checks passed.
    const live = await (await requestCall({ userId: callerId, username: number })).json();
    expect(live.status).toBe("insufficient");

    await prisma.receiverProfile.update({
      where: { userId: receiverId },
      data: { isAvailable: false },
    });
    const offline = await (await requestCall({ userId: callerId, username: number })).json();
    expect(offline.reason).toBe("receiver_not_accepting_calls");
  });
});
