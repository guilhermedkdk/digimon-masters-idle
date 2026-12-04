-- GDD 0.47 gives the Impmon line its Champion, Devimon (D60). The provisional IceDevimon and
-- Mephistomon leave the world, so the Digimon that had those forms become Devimon.
UPDATE "digimon" SET "species" = 'devimon' WHERE "species" IN ('icedevimon', 'mephistomon');
--> statement-breakpoint
-- The starters share the account's transaction, so a Digimon created later came from a hatch or
-- a Jogress; the instant is unknown, so the farm takes the new encounters from now on (PVE14).
UPDATE "accounts" SET "first_hatch_at" = (EXTRACT(EPOCH FROM now()) * 1000)::bigint
  WHERE EXISTS (SELECT 1 FROM "digimon" WHERE "digimon"."account_id" = "accounts"."id"
    AND "digimon"."created_at" > "accounts"."created_at");
