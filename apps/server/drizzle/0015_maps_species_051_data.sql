-- GDD 0.51 replaces the provisional Maps 2 and 3, Wind and Earth, with Mountain and Glacier, in the
-- same places of the chain: the farm, the boss clocks and the boss wins follow.
UPDATE "farms" SET "map" = CASE "map" WHEN 'wind' THEN 'mountain' ELSE 'glacier' END
  WHERE "map" IN ('wind', 'earth');
--> statement-breakpoint
UPDATE "farms" SET "boss_clocks" = (
  SELECT jsonb_object_agg(CASE "key" WHEN 'wind' THEN 'mountain' WHEN 'earth' THEN 'glacier' ELSE "key" END, "value")
  FROM jsonb_each("boss_clocks")
) WHERE "boss_clocks" ?| ARRAY['wind', 'earth'];
--> statement-breakpoint
-- The map is part of the key: a win already stored for the new id keeps the later date.
INSERT INTO "boss_wins" ("account_id", "map", "last_win_at")
  SELECT "account_id", CASE "map" WHEN 'wind' THEN 'mountain' ELSE 'glacier' END, "last_win_at"
  FROM "boss_wins" WHERE "map" IN ('wind', 'earth')
  ON CONFLICT ("account_id", "map") DO UPDATE
  SET "last_win_at" = GREATEST("boss_wins"."last_win_at", EXCLUDED."last_win_at");
--> statement-breakpoint
DELETE FROM "boss_wins" WHERE "map" IN ('wind', 'earth');
--> statement-breakpoint
-- Veedramon, AeroVeedramon, JewelBeemon, BlackGatomon and LadyDevimon leave the world; a Digimon in
-- one of them becomes the Champion of its line, keeping level, size and grade. The parents a
-- Jogress keeps follow the same change.
UPDATE "digimon" SET "species" = CASE "species"
    WHEN 'jewelbeemon' THEN 'stingmon'
    WHEN 'blackgatomon' THEN 'gatomon'
    WHEN 'ladydevimon' THEN 'gatomon'
    ELSE 'exveemon'
  END
  WHERE "species" IN ('veedramon', 'aeroveedramon', 'jewelbeemon', 'blackgatomon', 'ladydevimon');
--> statement-breakpoint
UPDATE "digimon" SET "provenance" = (
  SELECT jsonb_agg(
    CASE WHEN "parent"->>'species' IN ('veedramon', 'aeroveedramon', 'jewelbeemon', 'blackgatomon', 'ladydevimon')
      THEN jsonb_set("parent", '{species}', to_jsonb(CASE "parent"->>'species'
        WHEN 'jewelbeemon' THEN 'stingmon'
        WHEN 'blackgatomon' THEN 'gatomon'
        WHEN 'ladydevimon' THEN 'gatomon'
        ELSE 'exveemon'
      END))
      ELSE "parent"
    END ORDER BY "position")
  FROM jsonb_array_elements("provenance") WITH ORDINALITY AS "parents"("parent", "position")
) WHERE "provenance" @> ANY (ARRAY[
  '[{"species": "veedramon"}]', '[{"species": "aeroveedramon"}]', '[{"species": "jewelbeemon"}]',
  '[{"species": "blackgatomon"}]', '[{"species": "ladydevimon"}]'
]::jsonb[]);
