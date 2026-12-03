ALTER TABLE "farms" ADD COLUMN "skill_order" uuid[];--> statement-breakpoint
UPDATE "farms" SET "skill_order" = "team";--> statement-breakpoint
ALTER TABLE "farms" ALTER COLUMN "skill_order" SET NOT NULL;
