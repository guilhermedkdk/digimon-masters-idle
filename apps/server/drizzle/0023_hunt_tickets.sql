CREATE TABLE "hunts" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"id" uuid NOT NULL,
	"hunt" text NOT NULL,
	"target" integer,
	"status" text NOT NULL,
	"started_at" bigint NOT NULL,
	"next_battle_at" bigint NOT NULL,
	"battle_index" integer DEFAULT 0 NOT NULL,
	"victories" integer DEFAULT 0 NOT NULL,
	"chips" integer DEFAULT 0 NOT NULL,
	"protections" integer DEFAULT 0 NOT NULL,
	"ended_at" bigint,
	"result" text
);
--> statement-breakpoint
ALTER TABLE "hunts" ADD CONSTRAINT "hunts_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- GDD 0.54 removes the cave (HUNT7): a team there goes back to the Hub, healed, with the farm
-- stopped in the forest until the player sends it out.
UPDATE "digimon" SET "hp" = NULL
  WHERE "id" IN (SELECT unnest("team") FROM "farms" WHERE "map" = 'cave');
--> statement-breakpoint
UPDATE "farms" SET "map" = 'forest', "status" = 'stopped',
  "left_at" = COALESCE("left_at", (EXTRACT(EPOCH FROM now()) * 1000)::bigint),
  "boss_clocks" = "boss_clocks" - 'cave'
  WHERE "map" = 'cave';
