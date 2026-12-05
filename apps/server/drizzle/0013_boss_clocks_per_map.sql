ALTER TABLE "farms" ADD COLUMN "boss_clocks" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "farms" ADD COLUMN "left_at" bigint;--> statement-breakpoint
-- The one clock of phase 9 belonged to the map in farm; it becomes that map's clock (HUNT6). A
-- stopped farm left combat at its last settlement.
UPDATE "farms" SET "boss_clocks" = jsonb_build_object("map", "boss_clock_ms") WHERE "boss_clock_ms" > 0;--> statement-breakpoint
UPDATE "farms" SET "left_at" = "settled_at" WHERE "status" = 'stopped';
