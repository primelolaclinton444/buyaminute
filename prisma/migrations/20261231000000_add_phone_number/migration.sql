-- Every user gets a unique, random 9-digit in-app number (never starting with 0).

ALTER TABLE "User" ADD COLUMN "phoneNumber" TEXT;

CREATE UNIQUE INDEX "User_phoneNumber_key" ON "User"("phoneNumber");

CREATE FUNCTION generate_phone_number() RETURNS TEXT
LANGUAGE plpgsql VOLATILE AS $$
DECLARE
  candidate TEXT;
BEGIN
  LOOP
    candidate := (100000000 + floor(random() * 900000000))::BIGINT::TEXT;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM "User" WHERE "phoneNumber" = candidate);
  END LOOP;
  RETURN candidate;
END;
$$;

-- Assign existing users one row at a time, so each pick sees the earlier ones.
DO $$
DECLARE
  existing RECORD;
BEGIN
  FOR existing IN SELECT "id" FROM "User" WHERE "phoneNumber" IS NULL LOOP
    UPDATE "User" SET "phoneNumber" = generate_phone_number() WHERE "id" = existing."id";
  END LOOP;
END;
$$;

-- The database assigns numbers itself, so no sign-up path can miss one.
ALTER TABLE "User"
  ALTER COLUMN "phoneNumber" SET DEFAULT generate_phone_number(),
  ALTER COLUMN "phoneNumber" SET NOT NULL,
  ADD CONSTRAINT "User_phoneNumber_format" CHECK ("phoneNumber" ~ '^[1-9][0-9]{8}$');
