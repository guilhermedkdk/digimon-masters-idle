ALTER TABLE "digimon" ALTER COLUMN "size" SET DATA TYPE numeric(5, 2);--> statement-breakpoint
ALTER TABLE "digimon" ADD COLUMN "provenance" jsonb;