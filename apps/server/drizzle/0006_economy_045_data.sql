-- GDD 0.45 changes what the inventory holds. The one potion becomes the Small HP Potion (ECO7);
-- each upgrade item cost 100 Data and becomes 100 energy (AQ-O2, AQ-O4); the element chips become
-- the generic evolution chip (DEV-15). Every account gets the eight Tamers for the alpha.
INSERT INTO "inventory" ("account_id", "item", "quantity")
  SELECT "account_id", 'potion:small', "quantity" FROM "inventory" WHERE "item" = 'potion'
  ON CONFLICT ("account_id", "item") DO UPDATE SET "quantity" = "inventory"."quantity" + EXCLUDED."quantity";
--> statement-breakpoint
DELETE FROM "inventory" WHERE "item" = 'potion';
--> statement-breakpoint
INSERT INTO "inventory" ("account_id", "item", "quantity")
  SELECT "account_id", 'energy', SUM("quantity") * 100 FROM "inventory"
  WHERE "item" LIKE 'upgrade:%' GROUP BY "account_id"
  ON CONFLICT ("account_id", "item") DO UPDATE SET "quantity" = "inventory"."quantity" + EXCLUDED."quantity";
--> statement-breakpoint
DELETE FROM "inventory" WHERE "item" LIKE 'upgrade:%';
--> statement-breakpoint
INSERT INTO "inventory" ("account_id", "item", "quantity")
  SELECT "account_id", 'chip:evolution', SUM("quantity") FROM "inventory"
  WHERE "item" LIKE 'chip:%' AND "item" <> 'chip:evolution' GROUP BY "account_id"
  ON CONFLICT ("account_id", "item") DO UPDATE SET "quantity" = "inventory"."quantity" + EXCLUDED."quantity";
--> statement-breakpoint
DELETE FROM "inventory" WHERE "item" LIKE 'chip:%' AND "item" <> 'chip:evolution';
--> statement-breakpoint
INSERT INTO "tamers" ("account_id", "tamer")
  SELECT "accounts"."id", "names"."tamer" FROM "accounts"
  CROSS JOIN (VALUES ('tai'), ('matt'), ('davis'), ('ken'), ('takato'), ('henry'), ('tk'), ('kari')) AS "names"("tamer")
  ON CONFLICT DO NOTHING;
