import type { Prisma } from "@prisma/client";
import { parsePhoneNumber } from "@/lib/phoneNumber";

/**
 * Finds a user by 9-digit number, id, email or display name.
 *
 * A 9-digit input only ever matches a number. Display names are free text, so
 * falling back to them would let someone named "123456789" take calls meant
 * for a mistyped number.
 */
export function userHandleWhere(handle: string): Prisma.UserWhereInput {
  const phoneNumber = parsePhoneNumber(handle);
  if (phoneNumber) return { phoneNumber };

  return {
    OR: [
      { id: { equals: handle, mode: "insensitive" } },
      { email: { equals: handle, mode: "insensitive" } },
      { name: { equals: handle, mode: "insensitive" } },
    ],
  };
}
