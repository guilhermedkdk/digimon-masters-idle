-- ECO9 and ECO10 of GDD 0.53: the team drinks the largest potion it holds, so the chosen kind goes,
-- and the threshold moves in steps of ten, 100% by default. Saved thresholds snap to the nearest step.
ALTER TABLE "accounts" ALTER COLUMN "potion_threshold" SET DEFAULT 100;--> statement-breakpoint
UPDATE "accounts" SET "potion_threshold" = round("potion_threshold" / 10.0) * 10;--> statement-breakpoint
UPDATE "presets" SET "potion_threshold" = round("potion_threshold" / 10.0) * 10;--> statement-breakpoint
ALTER TABLE "accounts" DROP COLUMN "potion";--> statement-breakpoint
ALTER TABLE "presets" DROP COLUMN "potion";
